import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { User } from "../models/User";
import { Task } from "../models/Task";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fyp-portal";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});

    // Hash password
    const hashedPw = await bcrypt.hash("password123", 10);

    // Create Supervisor
    const supervisor = await User.create({
      name: "Dr. Admin",
      email: "supervisor@fyp.com",
      password: hashedPw,
      role: "supervisor",
    });

    // Create Students
    const student1 = await User.create({
      name: "Alice Student",
      email: "student1@fyp.com",
      password: hashedPw,
      role: "student",
      supervisorId: supervisor._id,
    });

    const student2 = await User.create({
      name: "Bob Student",
      email: "student2@fyp.com",
      password: hashedPw,
      role: "student",
      supervisorId: supervisor._id,
    });

    // Create Tasks
    await Task.create([
      {
        title: "Project Proposal",
        description: "Submit your initial project proposal.",
        assignedTo: student1._id,
        createdBy: supervisor._id,
        stage: "proposal",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        priority: "high",
        status: "approved",
      },
      {
        title: "Literature Review",
        description: "Comprehensive review of existing literature.",
        assignedTo: student1._id,
        createdBy: supervisor._id,
        stage: "literature",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        priority: "medium",
        status: "in_progress",
      },
      {
        title: "Project Proposal",
        description: "Submit your initial project proposal.",
        assignedTo: student2._id,
        createdBy: supervisor._id,
        stage: "proposal",
        deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Overdue by 2 days
        priority: "high",
        status: "pending",
      },
    ]);

    console.log("Database seeded successfully!");
    console.log("First login credentials:");
    console.log("  Supervisor: supervisor@fyp.com / password123");
    console.log("  Student 1:  student1@fyp.com / password123");
    console.log("  Student 2:  student2@fyp.com / password123");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
