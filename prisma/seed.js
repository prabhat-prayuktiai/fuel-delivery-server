const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Clear existing data in order of FKs
  await prisma.paymentStatusHistory.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.orderAssignment.deleteMany({});
  await prisma.orderStatusHistory.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.fuelPrice.deleteMany({});
  await prisma.pumpServiceArea.deleteMany({});
  await prisma.pumpAdmin.deleteMany({});
  await prisma.driverProfile.deleteMany({});
  await prisma.customerProfile.deleteMany({});
  await prisma.pump.deleteMany({});
  await prisma.pincode.deleteMany({});
  await prisma.city.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed city: Ranchi
  const ranchi = await prisma.city.create({
    data: { name: 'Ranchi', state: 'Jharkhand', country: 'India' }
  });

  // Seed 10 Ranchi pincodes
  const ranchiPins = [
    '834001','834002','834003','834004','834005',
    '834006','834007','834008','834009','834010'
  ];
  await prisma.pincode.createMany({
    data: ranchiPins.map((code, i) => ({
      code,
      cityId: ranchi.id,
      areaName: `Ranchi Area ${i+1}`,
      lat: 23.3441 + (i * 0.002),
      lng: 85.3096 + (i * 0.002)
    }))
  });

  // Create 5 admin users
  const adminPhones = ['9000000001','9000000002','9000000003','9000000004','9000000005'];
  const admins = await Promise.all(adminPhones.map(phone =>
    prisma.user.create({
      data: { phoneNumber: phone, role: 'admin', isVerified: true, hasPersonalDetails: true }
    })
  ));

  // Create 3 pumps
  const pumps = await Promise.all([
    prisma.pump.create({
      data: {
        name: 'Ranchi Fuel Center A',
        ownerDisplayName: 'RFC A',
        cityId: ranchi.id,
        address: 'Main Road, Ranchi',
        pincode: ranchiPins[0],
        lat: 23.35, lng: 85.31, isActive: true
      }
    }),
    prisma.pump.create({
      data: {
        name: 'Ranchi Fuel Center B',
        ownerDisplayName: 'RFC B',
        cityId: ranchi.id,
        address: 'Circular Road, Ranchi',
        pincode: ranchiPins[3],
        lat: 23.34, lng: 85.32, isActive: true
      }
    }),
    prisma.pump.create({
      data: {
        name: 'Ranchi Fuel Center C',
        ownerDisplayName: 'RFC C',
        cityId: ranchi.id,
        address: 'Harmu Road, Ranchi',
        pincode: ranchiPins[6],
        lat: 23.33, lng: 85.30, isActive: true
      }
    })
  ]);

  // Map 5 admins to pumps (some pumps multi-admin)
  await prisma.pumpAdmin.createMany({
    data: [
      { pumpId: pumps[0].id, userId: admins[0].id },
      { pumpId: pumps[0].id, userId: admins[1].id },
      { pumpId: pumps[1].id, userId: admins[2].id },
      { pumpId: pumps[1].id, userId: admins[3].id },
      { pumpId: pumps[2].id, userId: admins[4].id }
    ]
  });

  // Assign service areas (10 pins split across 3 pumps, with overlaps)
  const pumpAreas = [
    { pump: pumps[0], pins: ranchiPins.slice(0,4) }, // 4 pins
    { pump: pumps[1], pins: ranchiPins.slice(3,7) }, // overlap 3..6
    { pump: pumps[2], pins: ranchiPins.slice(6,10) } // last 4
  ];
  for (const pa of pumpAreas) {
    await prisma.pumpServiceArea.createMany({
      data: pa.pins.map(pincode => ({ pumpId: pa.pump.id, pincode }))
    });
  }

  // Fuel prices - city-level for Ranchi
  await prisma.fuelPrice.createMany({
    data: [
      { cityId: ranchi.id, fuelType: 'diesel', price: 89.5, isActive: true },
      { cityId: ranchi.id, fuelType: 'petrol', price: 104.3, isActive: true },
      { cityId: ranchi.id, fuelType: 'cng', price: 75.0, isActive: true }
    ]
  });

  // Create 10 driver users + profiles distributed across pumps
  const driverPhones = Array.from({ length: 10 }, (_, i) => `98888888${(10+i).toString().slice(-2)}`);
  const drivers = [];
  for (let i = 0; i < 10; i++) {
    const user = await prisma.user.create({
      data: { phoneNumber: driverPhones[i], role: 'driver', isVerified: true, hasPersonalDetails: true }
    });
    const pump = pumps[i % pumps.length];
    const profile = await prisma.driverProfile.create({
      data: {
        userId: user.id,
        pumpId: pump.id,
        vehicleType: 'tanker',
        vehicleNumber: `JH-01-${1000 + i}`,
        capacityLiters: 5000,
        status: 'available',
        currentLat: 23.34 + (i * 0.001),
        currentLng: 85.31 + (i * 0.001)
      }
    });
    drivers.push({ user, profile, pump });
  }

  // Create 22 customers (20 active + 2 zero-order)
  const customerPhones = Array.from({ length: 22 }, (_, i) => `9113327${(100 + i).toString()}`);
  const customers = await Promise.all(customerPhones.map((phone, idx) =>
    prisma.user.create({
      data: { phoneNumber: phone, role: 'customer', isVerified: true, hasPersonalDetails: true,
        customerProfile: { create: {} }
      }
    })
  ));

  // Helper: pick a pump that serves a pincode
  async function pickPumpForPincode(pincode) {
    const svc = await prisma.pumpServiceArea.findMany({ where: { pincode } });
    if (svc.length === 0) return pumps[0];
    const r = Math.floor(Math.random() * svc.length);
    return pumps.find(p => p.id === svc[r].pumpId) || pumps[0];
  }

  // Create orders/payments for first 20 customers (2-4 orders each)
  for (let i = 0; i < 20; i++) {
    const customer = customers[i];
    const numOrders = 2 + Math.floor(Math.random() * 3); // 2..4
    for (let j = 0; j < numOrders; j++) {
      const pin = ranchiPins[(i + j) % ranchiPins.length];
      const pump = await pickPumpForPincode(pin);
      const assignedDriver = drivers[(i + j) % drivers.length].profile;
      const orderPublicId = `REQ-${Date.now()}-${i}-${j}`;
      const order = await prisma.order.create({
        data: {
          orderId: orderPublicId,
          userId: customer.id,
          pumpId: pump.id,
          assignedDriverId: assignedDriver.id,
          status: 'Order Received',
          fuelType: 'diesel',
          quantityLiters: 50 + (j * 10),
          amount: 89.5 * (50 + (j * 10)),
          customerPhone: customer.phoneNumber,
          deliveryAddress: {
            street: `Area ${j}`,
            city: 'Ranchi',
            state: 'Jharkhand',
            pincode: pin,
            coordinates: { latitude: 23.34 + (j * 0.001), longitude: 85.31 + (j * 0.001) }
          },
          paymentMethod: 'card',
          statusHistory: {
            create: {
              fromStatus: 'Order Received',
              toStatus: 'Order Received',
              byUserId: customer.id
            }
          }
        }
      });
      // Create a payment, randomly complete some
      const complete = Math.random() < 0.6;
      await prisma.payment.create({
        data: {
          orderRefId: order.id,
          orderPublicId: orderPublicId,
          userId: customer.id,
          amount: order.amount,
          currency: 'INR',
          status: complete ? 'completed' : 'pending',
          method: 'card',
          statusHistory: {
            create: {
              fromStatus: 'pending',
              toStatus: complete ? 'completed' : 'pending',
              source: 'seed'
            }
          }
        }
      });
      // If completed, add an Accepted status to order history
      if (complete) {
        await prisma.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: 'Order Received',
            toStatus: 'Accepted',
            byUserId: admins[0].id
          }
        });
      }
    }
  }

  // Leave last 2 customers with zero orders
}

main()
  .then(async () => {
    console.log('Seeded Postgres data successfully.');
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


