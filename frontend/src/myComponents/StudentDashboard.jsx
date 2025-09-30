import React, { useEffect, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './StudentDashboard.css';


function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const navigate = useNavigate();

  // Filters for course list

  const [filterName, setFilterName] = useState('');
  const [filterCode, setFilterCode] = useState('');
  const [filterDesc, setFilterDesc] = useState('');

  const getStudentAuthHeaders = () => {
    const token = localStorage.getItem('StudentToken');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };
  };

  const handleLogout = () => {
    localStorage.removeItem("StudentToken");
    navigate("/login");
  };


  const validate = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Course Name is required';
    if (!values.code) errors.code = 'Course Code is required';
    if (!values.description) errors.description = 'Course Description is required';
    return errors;
  };


  const loadCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/course/getCourses', getStudentAuthHeaders());
      const data = res.data;
      setCourses(Array.isArray(data?.courses) ? data.courses : []);
    } catch (e) {
      toast.error(e.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    const token = localStorage.getItem('StudentToken');
    if (!token) {
      toast.error('Please sign in as a student to manage your courses.');
      navigate('/login');
      return;
    }
    loadCourses();
  }, []);


  const onSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setLoading(true);
      if (editingCourse) {
        await axios.put(`http://localhost:8000/course/updateCourse/${editingCourse._id}`, values, getStudentAuthHeaders());
        toast.success('Course updated');
      } else {
        await axios.post('http://localhost:8000/course/addCourse', values, getStudentAuthHeaders());
        toast.success('Course added');
      }
      setEditingCourse(null);
      resetForm();
      loadCourses();
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Operation failed';
      toast.error(msg);
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };


  const handleEdit = (course) => {
    setEditingCourse(course);
  };


  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      setLoading(true);
      await axios.delete(`http://localhost:8000/course/deleteCourse/${id}`, getStudentAuthHeaders());
      toast.success('Course deleted');
      loadCourses();
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Delete failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };


  const initialValues = editingCourse ? {
    name: editingCourse.name,
    code: editingCourse.code,
    description: editingCourse.description
  } : { name: '', code: '', description: '' };


  return (
    <div className="user-crud-container container student-dashboard-container">
      <h1 className="user-crud-title">My Courses</h1>


      <div className="user-form">
        <h3>{editingCourse ? 'Edit Course' : 'Add Course'}</h3>
        <Formik enableReinitialize initialValues={initialValues} validate={validate} onSubmit={onSubmit}>
          {({ isSubmitting }) => (
            <Form>
              <div className="form-group">
                <label className="form-label">Course Name</label>
                <Field name="name" type="text" className="form-input" />
                <ErrorMessage name="name" component="div" className="error-text" />
              </div>
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <Field name="code" type="text" className="form-input" />
                <ErrorMessage name="code" component="div" className="error-text" />
              </div>
              <div className="form-group">
                <label className="form-label">Course Description</label>
                <Field name="description" as="textarea" className="form-input" />
                <ErrorMessage name="description" component="div" className="error-text" />
              </div>
              <div className="form-actions">
                <button type="submit" disabled={isSubmitting || loading} className="btn btn-primary">
                  {isSubmitting || loading ? (editingCourse ? 'Updating...' : 'Saving...') : (editingCourse ? 'Update Course' : 'Add Course')}
                </button>
                {editingCourse && (
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingCourse(null)}>Cancel</button>
                )}
              </div>
            </Form>
          )}
        </Formik>
      </div>
  
        <div style={{ display: "flex", justifyContent: "center" }}>
        <button
          style={{
            backgroundColor: "green",
            color: "white",
            marginTop: "10px",
            padding: "8px 16px",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

        <div className="users-list" style={{ marginTop: 24 }}>
          <h3>Courses ({courses.length})</h3>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <input
              type="text"
              placeholder="Search by name"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              style={{ padding: '6px 8px' }}
            />
            <input
              type="text"
              placeholder="Search by code"
              value={filterCode}
              onChange={(e) => setFilterCode(e.target.value)}
              style={{ padding: '6px 8px' }}
            />
            <input
              type="text"
              placeholder="Search by description"
              value={filterDesc}
              onChange={(e) => setFilterDesc(e.target.value)}
              style={{ padding: '6px 8px' }}
            />
            <button className="btn btn-secondary" onClick={() => { }}>Search</button>
            <button
              className="btn btn-secondary"
              onClick={() => { setFilterName(''); setFilterCode(''); setFilterDesc(''); }}
            >
              Clear
            </button>
          </div>
          {loading ? (
            <div className="loading-message">Loading courses...</div>
          ) : courses.length === 0 ? (
            <div className="empty-message">No courses found.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="users-table courses-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ color: 'white', textAlign: 'left', padding: '8px' }}>Name</th>
                    <th style={{ color: 'white', textAlign: 'left', padding: '8px' }}>Code</th>
                    <th style={{ color: 'white', textAlign: 'left', padding: '8px' }}>Description</th>
                    <th style={{ color: 'white', textAlign: 'left', padding: '8px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const name = filterName.trim().toLowerCase();
                    const code = filterCode.trim().toLowerCase();
                    const desc = filterDesc.trim().toLowerCase();
                    const filteredCourses = courses.filter((c) => {
                      const nameMatch = !name || (c.name || '').toLowerCase().includes(name);
                      const codeMatch = !code || (c.code || '').toLowerCase().includes(code);
                      const descMatch = !desc || (c.description || '').toLowerCase().includes(desc);
                      return nameMatch && codeMatch && descMatch;
                    });
                    return filteredCourses.map((course) => (
                      <tr key={course._id}>
                        <td style={{ padding: '5px' }}>{course.name}</td>
                        <td style={{ padding: '5px' }}>{course.code}</td>
                        <td style={{ padding: '5px' }}>{course.description}</td>
                        <td style={{ padding: '5px' }} className="courses-actions">
                          <button className="btn btn-warning" onClick={() => handleEdit(course)}>Edit</button>
                          <button className="btn btn-danger" onClick={() => handleDelete(course._id)}>Delete</button>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      );
}


      export default StudentDashboard;
