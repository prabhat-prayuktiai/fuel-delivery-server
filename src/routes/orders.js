const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { pgProtect, restrictToRoles } = require('../middleware/auth');

const SPEC_STATUSES = [
  'Order Received',
  'Accepted',
  'Assigned',
  'Picked Up',
  'On The Way',
  'Delivered',
  'Rejected',
  'Cancelled'
];

function toOrderResponse(o) {
  return {
    id: o.orderId,
    fuelType: o.fuelType,
    quantity: o.quantityLiters,
    amount: Number(o.amount),
    status: o.status,
    createdAt: o.createdAt,
    deliveredAt: o.deliveredAt || undefined,
    customerPhone: o.customerPhone || undefined,
    deliveryAddress: o.deliveryAddress || undefined
  };
}

async function pickPumpForPincode(pincode) {
  const svc = await prisma.pumpServiceArea.findMany({ where: { pincode } });
  if (svc.length === 0) {
    const anyPump = await prisma.pump.findFirst();
    return anyPump;
  }
  const picked = svc[Math.floor(Math.random() * svc.length)];
  return prisma.pump.findUnique({ where: { id: picked.pumpId } });
}

// POST /orders
router.post('/', pgProtect, async (req, res) => {
  try {
    const {
      id: clientId,
      fuelType,
      quantity,
      amount,
      price,
      status,
      customerPhone,
      deliveryAddress
    } = req.body || {};

    if (!fuelType || !quantity || !(amount || price) || !deliveryAddress || !deliveryAddress.pincode) {
      return res.status(400).json({ success: false, message: 'Invalid order payload' });
    }

    const orderId = clientId && String(clientId).startsWith('REQ-')
      ? clientId
      : `REQ-${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const pump = await pickPumpForPincode(String(deliveryAddress.pincode));
    if (!pump) {
      return res.status(400).json({ success: false, message: 'No pump available for this pincode' });
    }

    const initialStatus = status && SPEC_STATUSES.includes(status) ? status : 'Order Received';

    const created = await prisma.order.create({
      data: {
        orderId,
        userId: req.pgUser.id,
        pumpId: pump.id,
        status: initialStatus,
        fuelType,
        quantityLiters: Number(quantity),
        amount: Number(amount || price),
        customerPhone: customerPhone || req.pgUser.phoneNumber,
        deliveryAddress,
        paymentMethod: 'card',
        statusHistory: {
          create: { fromStatus: initialStatus, toStatus: initialStatus, byUserId: req.pgUser.id }
        }
      }
    });

    return res.json({ success: true, order: toOrderResponse(created) });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to create order' });
  }
});

// GET /orders/my-orders
router.get('/my-orders', pgProtect, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.pgUser.id },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders.map(toOrderResponse));
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// GET /orders (owner/admin)
router.get('/', pgProtect, restrictToRoles('owner'), async (req, res) => {
  try {
    const adminPumps = await prisma.pumpAdmin.findMany({
      where: { userId: req.pgUser.id },
      select: { pumpId: true }
    });
    const pumpIds = adminPumps.map(p => p.pumpId);
    const orders = await prisma.order.findMany({
      where: { pumpId: { in: pumpIds } },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders.map(toOrderResponse));
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// GET /orders/history
router.get('/history', pgProtect, async (req, res) => {
  try {
    const delivered = await prisma.order.findMany({
      where: {
        userId: req.pgUser.id,
        status: { in: ['Delivered', 'Cancelled', 'Rejected'] }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(delivered.map(toOrderResponse));
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to fetch order history' });
  }
});

// PATCH /orders/:orderId/status
router.patch('/:orderId/status', pgProtect, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body || {};
    if (!status || !SPEC_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await prisma.order.findUnique({ where: { orderId } });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Authorization: owner of the pump or assigned driver can update
    let allowed = false;
    if (order.assignedDriverId) {
      const driver = await prisma.driverProfile.findUnique({ where: { id: order.assignedDriverId } });
      if (driver) {
        const driverUser = await prisma.user.findUnique({ where: { id: driver.userId } });
        if (driverUser && driverUser.id === req.pgUser.id) {
          allowed = true;
        }
      }
    }
    if (!allowed) {
      const isOwner = await prisma.pumpAdmin.findFirst({
        where: { pumpId: order.pumpId, userId: req.pgUser.id }
      });
      if (isOwner) allowed = true;
    }
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const updated = await prisma.order.update({
      where: { orderId },
      data: {
        status,
        deliveredAt: status === 'Delivered' ? new Date() : order.deliveredAt,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: status,
            byUserId: req.pgUser.id
          }
        }
      }
    });

    return res.json({ success: true, order: toOrderResponse(updated) });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Failed to update status' });
  }
});

module.exports = router;


