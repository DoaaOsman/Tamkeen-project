const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const companyRoutes = require("./routes/company.routes");
const adminRoutes = require("./routes/admin.routes");
const opportunityRoutes = require("./routes/opportunity.routes");
const guidanceRoutes = require("./routes/guidance.routes");
const skillRoutes = require("./routes/skill.routes");
const notificationRoutes = require("./routes/notification.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/guidance", guidanceRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((req, res) => res.status(404).json({ message: "المسار غير موجود" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "حدث خطأ في الخادم" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Smart GPMS API running on http://localhost:${PORT}`));
