const mongoose = require('mongoose');
const courseSchema = new mongoose.Schema({
  CourseName: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 50
  },
  CourseCode: {
    type: String,
    required: true,
    unique: true
  },
  CourseDesc : {
    type: String,
    required : true,
  },
  studentID: {  
        type: mongoose.Schema.Types.ObjectId,
        required: true
  }
});
module.exports = mongoose.model('Course', courseSchema);