const Course = require('../models/course');


const createCourse = async (req, res) => {
  try {
    const studentID = req.studentID; // set by student auth middleware
    if (!studentID) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Support both frontend payload shapes
    const name = req.body.name || req.body.CourseName;
    const code = req.body.code || req.body.CourseCode;
    const description = req.body.description || req.body.CourseDesc;

    if (!name || !code || !description) {
      return res.status(400).json({ message: 'Course name, code and description are required' });
    }

    const course = await Course.create({
      CourseName: name,
      CourseCode: code,
      CourseDesc: description,
      studentID
    });
    
    const normalized = {
      _id: course._id,
      name: course.CourseName,
      code: course.CourseCode,
      description: course.CourseDesc,
    };

    return res.status(201).json({ status: 'fulfilled', course: normalized });
  } catch (err) {
    if (err && (err.code === 11000 || err.code === '11000')) {
      return res.status(409).json({ status: 'error', message: 'Course code must be unique.' });
    }
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ status: 'error', message: 'Invalid course data', details: err.errors });
    }
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

const getCourses = async (req, res) => {
  try {
    const studentID = req.studentID;
    if (!studentID) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const items = await Course.find({ studentID }).sort({ _id: -1 });
    const courses = items.map((c) => ({
      _id: c._id,
      name: c.CourseName,
      code: c.CourseCode,
      description: c.CourseDesc,
    }));
    return res.status(200).json({ courses });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Update a course owned by the logged-in student
const updateCourse = async (req, res) => {
  try {
    const studentID = req.studentID;
    const id = req.params.id;
    if (!studentID) return res.status(401).json({ message: 'Unauthorized' });
    if (!id) return res.status(400).json({ message: 'Course id is required' });

    const updates = {};
    if (req.body.name || req.body.CourseName) updates.CourseName = req.body.name || req.body.CourseName;
    if (req.body.code || req.body.CourseCode) updates.CourseCode = req.body.code || req.body.CourseCode;
    if (req.body.description || req.body.CourseDesc) updates.CourseDesc = req.body.description || req.body.CourseDesc;

    const updated = await Course.findOneAndUpdate(
      { _id: id, studentID },
      updates,
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Course not found' });

    return res.status(200).json({
      course: {
        _id: updated._id,
        name: updated.CourseName,
        code: updated.CourseCode,
        description: updated.CourseDesc,
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const studentID = req.studentID;
    const id = req.params.id;
    if (!studentID) return res.status(401).json({ message: 'Unauthorized' });
    if (!id) return res.status(400).json({ message: 'Course id is required' });

    const deleted = await Course.findOneAndDelete({ _id: id, studentID });
    if (!deleted) return res.status(404).json({ message: 'Course not found' });
    return res.status(200).json({ message: 'Course deleted' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports =  { createCourse, getCourses, updateCourse, deleteCourse }