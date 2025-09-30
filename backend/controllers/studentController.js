const student = require('../models/students.js');
const nodemailer = require("nodemailer");
const generator = require('generate-password');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const signUp = async (req, res) => {
    try {
        const data = req.body;
        teacherID = req.teacherID
        if (!data.name || !data.email || !data.course || !teacherID) {
            return res.status(400).json({ status: "error", message: "Name, Email, and Course are required" });
        }

        const existingUser = await student.findOne({ email: data.email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ message: "Student already exists" });
        }

        const password = generator.generate({
            length: 8,
            numbers: true,
            uppercase: true,
            symbols: true,
            strict: true
        });

        const saltRounds = 10;
        const salt = await bcrypt.genSalt(saltRounds);
        const hashedPassword = await bcrypt.hash(password, salt);

        await student.create({
            name: data.name.trim(),
            email: data.email.toLowerCase().trim(),
            password: hashedPassword,
            course: data.course,
            teacherID: teacherID
        });

         //sending mail via nodemailer

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'anasnoor099@gmail.com',
                pass: 'jnlg crde mnlr ebia',
            }
        });

        const mailOptions = {
            from: 'anasnoor099@gmail.com',
            to: data.email,
            subject: 'Your Student Account Password',
            text: `Hi ${data.name},\n\nYour student account has been created.\nHere is your password: ${password}\n\nPlease keep it secure.\n\nRegards,\nTeam`
        };
        
        await transporter.sendMail(mailOptions);
     

        return res.status(201).json({ message: "Student added " });
    } catch (err) {
        console.error("Signup error:", err);
        if (err && (err.code === 11000 || err.code === '11000')) {
            const fields = Object.keys(err.keyPattern || {});
            const field = fields.length ? fields[0] : 'field';
            return res.status(409).json({ message: `Duplicate ${field}. A record with this ${field} already exists.` });
        }
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { email, name, course, dob } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required to update user" });
        }

        const updatedStud = await student.findOneAndUpdate(
            { email: email.toLowerCase().trim() },
            { name, course},
            { new: true }
        );

        if (updatedStud) {
            return res.status(200).json({ message: "Student updated successfully", student: updatedStud });
        } else {
            return res.status(404).json({ message: "Student not found for update." });
        }
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const email = req.params.email;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const result = await student.findOneAndDelete({ email: email.toLowerCase().trim() });

        if (result) {
            return res.status(200).json({ message: "Student deleted successfully", student: result });
        } else {
            return res.status(404).json({ message: "Student not found" });
        }

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};
const studentData = async (req, res) => {
    try {
        const teacherID = req.teacherID

        let page = parseInt(req.query.page) || 1;
        let size = parseInt(req.query.size) || 5;

        if (page < 1) page = 1;
        if (size < 1) size = 5;

        const skip = (page - 1) * size;

        const total = await student.countDocuments({ teacherID });
        const students = await student
            .find({ teacherID })
            .sort({ _id: -1 })
            .skip(skip)
            .limit(size);


        // const students = await student.find({ teacherID });
        return res.status(200).json({
            students,
            total,
        });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Error fetching users", error: err.message });
    }
};

const StudentSignin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and Password are required" });
        }

        //  Find user by email only
        const existingStudent = await student.findOne({ email: email.toLowerCase().trim() });

        if (!existingStudent) {
            return res.status(404).json({ message: "Studnet not found" });
        }

        // Compare entered password with hashed password
        const isMatch = await bcrypt.compare(password, existingStudent.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect credentials" });
        }

        // Generate JWT token
        const secret = 'mysecretkeybro';
        const token = jwt.sign({ studentID: existingStudent._id }, secret, { expiresIn: '1h' });

        return res.status(200).json({ message: "Student signed in successfully", token: token });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

module.exports = {
    signUp,
    studentData,
    updateStudent,
    deleteStudent,
    StudentSignin
};