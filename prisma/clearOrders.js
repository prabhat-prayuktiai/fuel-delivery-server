const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const ps = await prisma.paymentStatusHistory.deleteMany({});
    const pa = await prisma.payment.deleteMany({});
    const oa = await prisma.orderAssignment.deleteMany({});
    const osh = await prisma.orderStatusHistory.deleteMany({});
    const o = await prisma.order.deleteMany({});

    console.log('Deleted:', {
      paymentStatusHistory: ps.count,
      payments: pa.count,
      orderAssignments: oa.count,
      orderStatusHistory: osh.count,
      orders: o.count
    });
  } catch (e) {
    console.error('Error clearing orders:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();


