const prisma = require("../config/prisma");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// ─── Get Dashboard Stats ───────────────────────────────────
const getDashboardStats = asyncHandler(async (req, res) => {
  const period = req.query.period || "today"; // today | week | month

  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Calculate period start based on filter
  let periodStart = new Date(today);
  let previousStart = new Date(today);
  if (period === "week") {
    periodStart.setDate(periodStart.getDate() - 7);
    previousStart.setDate(previousStart.getDate() - 14);
  } else if (period === "month") {
    periodStart.setMonth(periodStart.getMonth() - 1);
    previousStart.setMonth(previousStart.getMonth() - 2);
  } else {
    // today
    previousStart.setDate(previousStart.getDate() - 1);
  }

  const periodEnd = tomorrow; // always up to end of today
  const previousEnd = new Date(periodStart);

  const [
    periodOPD,
    previousOPD,
    periodRevenue,
    totalServices,
    periodExpenses,
  ] = await Promise.all([
    prisma.opdVisit.count({ where: { visitDate: { gte: periodStart, lt: periodEnd } } }),
    prisma.opdVisit.count({ where: { visitDate: { gte: previousStart, lt: previousEnd } } }),
    prisma.opdVisit.aggregate({
      where: { visitDate: { gte: periodStart, lt: periodEnd }, paymentStatus: "PAID" },
      _sum: { fee: true },
    }),
    prisma.service.count({ where: { status: "ACTIVE" } }),
    prisma.expense.aggregate({
      where: { expenseDate: { gte: periodStart, lt: periodEnd } },
      _sum: { amount: true },
    }),
  ]);

  const opdChange = previousOPD > 0
    ? (((periodOPD - previousOPD) / previousOPD) * 100).toFixed(1)
    : 0;

  // Revenue chart data
  const chartDays = period === "month" ? 30 : period === "week" ? 7 : 7;
  const revenueData = [];
  for (let i = chartDays - 1; i >= 0; i--) {
    const dayStart = new Date(today);
    dayStart.setDate(dayStart.getDate() - i);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const [opdRev] = await Promise.all([
      prisma.opdVisit.aggregate({
        where: { visitDate: { gte: dayStart, lt: dayEnd }, paymentStatus: "PAID" },
        _sum: { fee: true },
      }),
    ]);

    revenueData.push({
      day: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
      opd: parseFloat(opdRev._sum.fee || 0),
    });
  }

  return res.status(200).json(
    new ApiResponse(200, {
      stats: {
        todayOPD: { count: periodOPD, change: opdChange },
        todayRevenue: parseFloat(periodRevenue._sum.fee || 0),
        totalServices,
        totalExpense: parseFloat(periodExpenses._sum.amount || 0),
      },
      revenueData,
    }, "Dashboard stats fetched successfully")
  );
});

// ─── Get Recent Activities ─────────────────────────────────
const getRecentActivities = asyncHandler(async (req, res) => {
  const [recentOPD, recentDeposits] = await Promise.all([
    prisma.opdVisit.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { patient: { select: { name: true } }, doctor: { select: { name: true } } },
    }),
    prisma.deposit.findMany({
      take: 5,
      orderBy: { paymentDate: "desc" },
      include: { patient: { select: { name: true } } },
    }),
  ]);

  const activities = [
    ...recentOPD.map((v) => ({
      title: "New OPD Visit",
      description: `${v.patient.name} visited Dr. ${v.doctor.name}`,
      time: v.createdAt,
      type: "opd",
    })),
    ...recentDeposits.map((d) => ({
      title: "Payment Received",
      description: `₹${d.amount} deposit from ${d.patient.name}`,
      time: d.paymentDate,
      type: "payment",
    })),
  ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);

  return res.status(200).json(
    new ApiResponse(200, activities, "Recent activities fetched successfully")
  );
});

// ─── Get Upcoming Appointments ─────────────────────────────
const getUpcomingAppointments = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const appointments = await prisma.opdVisit.findMany({
    where: {
      visitDate: { gte: today, lt: tomorrow },
      paymentStatus: { not: "PAID" },
    },
    include: {
      patient: { select: { name: true } },
      doctor: { select: { name: true, specialization: true } },
    },
    orderBy: { tokenNumber: "asc" },
    take: 10,
  });

  return res.status(200).json(
    new ApiResponse(200, appointments.map((a) => ({
      patient: a.patient.name,
      doctor: a.doctor.name,
      time: a.visitDate,
      type: "Consultation",
      token: a.tokenNumber,
    })), "Upcoming appointments fetched successfully")
  );
});

module.exports = {
  getDashboardStats,
  getRecentActivities,
  getUpcomingAppointments,
};
