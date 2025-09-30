import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';



function Login() {
    const navigate = useNavigate();
    
    const LoginSchema = yup.object().shape({
        email: yup
            .string()
            .required('Email is required')
            .matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/,
                'Invalid email format'),
        // password: yup
        //     .string()
        //     .required('Password is required')
        //     .min(8, 'Password must be at least 8 characters')
        //     .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&]).{8,14}$/,
        //         'Password must be 8-14 chars, with letters, numbers & a special character'),
        // role: yup.string().oneOf(['teacher', 'student']).required(),
    });

    return (
        <div className="app-container">
            <Formik
                initialValues={{ email: '', password: '', role: 'teacher' }}
                validationSchema={LoginSchema}
                onSubmit={async (values, { setSubmitting, resetForm }) => {
                    try {
                        const formObject = {
                            email: values.email.trim().toLowerCase(),
                            password: values.password,
                        };

                        if (values.role === 'student') {
                            const res = await axios.post('http://localhost:8000/student/signin', formObject);
                            if (res.status === 200) {
                                toast.success(res.data.message);
                                // store student token for authenticated student actions
                                localStorage.setItem('StudentToken', res.data.token);
                                resetForm();
                                navigate('/student-dashboard');
                            } else {
                                toast.error(res.data.message || 'Signin failed');
                            }
                        } else {
                            const res = await axios.post('http://localhost:8000/user/signin', formObject);
                            if (res.status === 200) {
                                toast.success(res.data.message);
                                resetForm();
                                localStorage.setItem('TeacherID', res.data.token);
                                navigate('/dashboard');
                            } else {
                                toast.error(res.data.message || 'Signin failed');
                            }
                        }
                    } catch (err) {
                        const status = err.response?.status;
                        const message = err.response?.data?.message || 'Something went wrong, please try again later.';
                        if (status === 400 || status === 401 || status === 404 || status === 409) {
                            toast.error(message);
                        } else {
                            toast.error(message);
                        }
                    } finally {
                        setSubmitting(false);
                    }
                }}
            >
                {({ isSubmitting }) => (
                    <Form id="userForm" className="card" >
                        <h2>Login</h2>

                        <Field id="Email" name="email" type="text" placeholder="Email Address" />
                        <ErrorMessage name="email" component="p" className="error" />

                        <Field id="Password" name="password" type="password" placeholder="Password" autoComplete="new-password" />
                        <ErrorMessage name="password" component="p" className="error" />

                        <div style={{ marginBottom: '10px' }}>
                            <label style={{ marginRight: 8 }}>Role</label>
                            <Field as="select" name="role">
                                <option value="teacher">Teacher</option>
                                <option value="student">Student</option>
                            </Field>
                            <ErrorMessage name="role" component="p" className="error" />
                        </div>

                        <button type="submit" id="signinButton" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Submit'}</button>
                        <p className="center">Don't have an account? <Link to="/" className="link">Sign Up</Link></p>
                    </Form>
                )}
            </Formik>
        </div>
    );
}

export default Login;
