import axios from "axios";
import "./Signup.css";
import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from "react-hot-toast";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';


function Signup() {
    const [dataObj, setDataObj] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editEmail, setEditEmail] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const formikRef = useRef();

    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const res = await fetch('http://localhost:8000/user/getUsers');
            const data = await res.json();
            setDataObj(data);
        } catch (err) {
            console.error("Error fetching users:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const SignupSchema = yup.object().shape({
        name: yup
            .string()
            .required('Name is required')
            .min(3, 'Name must be at least 3 characters')
            .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, 'Name must contain only alphabets and one space (no extra spaces)'),
        email: yup
            .string()
            .required('Email is required')
            .matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/,'Invalid email format'),
        password: yup
            .string()
            .when('$isEditing', {
                is: true,
                then: (schema) => schema.notRequired(),
                otherwise: (schema) => schema.required('Password is required')
                    .min(8, 'Password must be at least 8 characters')
                    .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,14}$/, 'Password must be 8-14 chars, with letters, numbers & a special character'),
            }),
        confirmPassword: yup
            .string()
            .when('password', (password, schema) => {
                if (!password) return schema.notRequired();
                return schema.oneOf([yup.ref('password')], 'Passwords do not match');
            })
    });

    // Prevent spaces in email, block spaces in password, and restrict name input
    const emailKey = (e) => {
        if (e.key === ' ') {
            e.preventDefault();
        }
    };

    const passwordKey = (e) => {
        if (e.key === ' ') {
            e.preventDefault();
        }
    };

    const handleNameKeyDown = (e) => {
        const key = e.key;
        const value = e.target.value;
        const cursorPos = e.target.selectionStart;

        // Allow navigation and deletion keys
        if (
            key === 'Backspace' ||
            key === 'ArrowLeft' ||
            key === 'ArrowRight' ||
            key === 'Delete'
        ) {
            return;
        }

        // Allow only letters and single spaces
        if (!/^[a-zA-Z ]$/.test(key)) {
            e.preventDefault();
            return;
        }

        // Block leading space
        if (cursorPos === 0 && key === ' ') {
            e.preventDefault();
            return;
        }

        // Block consecutive spaces
        if (key === ' ' && (value[cursorPos - 1] === ' ' || value[cursorPos] === ' ')) {
            e.preventDefault();
        }
    };

    const handleDelete = async (email) => {
        try {
            await axios.delete(`http://localhost:8000/user/delete/${email}`);
            toast.success("User deleted");
            if (editEmail === email) {
                setIsEditing(false);
                setEditEmail(null);
                formikRef.current?.resetForm();
            }
            fetchData();
        } catch (err) {
            toast.error("Delete failed");
            console.error(err);
        }
    };

    const handleEdit = (user) => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIsEditing(true);
        setEditEmail(user.email);
        formikRef.current?.setValues({
            name: user.name,
            email: user.email,
            password: '',
            confirmPassword: '',
        });
    };

    return (
        <>
            <div className="app-container">
                <Formik
                    innerRef={formikRef}
                    initialValues={{ name: '', email: '', password: '', confirmPassword: '' }}
                    validationSchema={SignupSchema}
                    validateOnBlur
                    validateOnChange
                    onSubmit={async (values, { setSubmitting, resetForm }) => {
                        const userPayload = {
                            name: values.name.trim(),
                            email: values.email.trim().toLowerCase(),
                        };
                        if (values.password) userPayload.password = values.password;

                        try {
                            if (isEditing) {
                                const res = await axios.put('http://localhost:8000/user/update', userPayload);
                                if (res.status === 200) {
                                    toast.success(res.data.message || 'User updated successfully');
                                }
                            } else {
                                const res = await axios.post('http://localhost:8000/user/signup', userPayload);
                                if (res.status === 201) {
                                    toast.success(res.data.message || 'Signup successful');
                                    navigate('/login');
                                }
                            }
                            resetForm();
                            setIsEditing(false);
                            setEditEmail(null);
                            fetchData();
                        } catch (err) {
                            const status = err.response?.status;
                            const message = err.response?.data?.message || 'Unexpected error';

                            if (status === 400) {
                                if (err.response?.data?.message) {
                                    toast.error(err.response.data.message);
                                } else {
                                    toast.error('All fields are required.');
                                }
                            } else if (status === 409) {
                                toast.error('User already exists with this email.');
                            } else if (status >= 500) {
                                toast.error('Server error. Please try again later.');
                            } else {
                                toast.error(message);
                            }
                        } finally {
                            setSubmitting(false);
                        }
                    }}
                    context={{ isEditing }}
                >
                    {({ isSubmitting }) => (
                        <Form id="userForm" className="card" autoComplete="off">
                            <h2>{isEditing ? 'Update User' : 'Signup Form'}</h2>

                            <Field
                                name="name"
                                type="text"
                                placeholder="Name"
                                onKeyDown={handleNameKeyDown}
                                id="Name"
                            />
                            <ErrorMessage name="name" component="p" className="error" />

                            <Field
                                name="email"
                                type="email"
                                placeholder="Email"
                                onKeyDown={emailKey}
                                readOnly={isEditing}
                            />
                            <ErrorMessage name="email" component="p" className="error" />

                            {!isEditing && (
                                <>
                                    <Field
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Password"
                                        onKeyDown={passwordKey}
                                    />
                                    <ErrorMessage name="password" component="p" className="error" />

                                    <Field
                                        name="confirmPassword"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Confirm Password"
                                        onKeyDown={passwordKey}
                                    />
                                    <ErrorMessage name="confirmPassword" component="p" className="error" />
                                    <div style={{ marginBottom: '10px' }}>
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={showPassword}
                                                onChange={(e) => setShowPassword(e.target.checked)}
                                            />{' '}
                                            Show Password
                                        </label>
                                    </div>
                                </>
                            )}

                            <button type="submit" disabled={isSubmitting}>{isSubmitting ? (isEditing ? 'Updating...' : 'Signing up...') : (isEditing ? 'Update' : 'Signup')}</button>
                            <p className="center">Already have an account? <Link to="/login" className="link">Sign In</Link></p>
                        </Form>
                    )}
                </Formik>
            </div>
        </>
    );
}

export default Signup;