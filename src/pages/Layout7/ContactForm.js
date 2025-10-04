"use client";
import React, { useEffect, useState } from "react";
import styles from "./ContactForm.module.css";
import { Form, Button } from "react-bootstrap";
import { DatePicker, message } from "antd";
import axios from "axios";
import UploadFile from "./Upload";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    service_id: "",
    preferred_datetime: "",
    problem: "",
    images: [],
  });

  const [errors, setErrors] = useState({});
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const onDateChange = (value, dateString) => {
    setFormData({ ...formData, preferred_datetime: dateString });
    setErrors({ ...errors, preferred_datetime: "" });
  };

  const handleFileUpload = (files) => {
    setFormData({ ...formData, images: files });
    setErrors({ ...errors, images: "" });
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.phone) newErrors.phone = "Phone is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.address) newErrors.address = "Address is required";
    if (!formData.service_id) newErrors.service_id = "Service is required";
    if (!formData.preferred_datetime)
      newErrors.preferred_datetime = "Date & time required";
    if (!formData.problem) newErrors.problem = "Problem description required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      message.error("Please fill all required fields");
      return;
    }

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === "images") {
          formData.images.forEach((file) => {
            data.append("images[]", file);
          });
        } else {
          data.append(key, formData[key]);
        }
      });

      const response = await axios.post(
        "https://dashboard.workmentogo.ca/save-request",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      message.success("Service booked successfully!");
      setFormData({
        name: "",
        phone: "",
        email: "",
        address: "",
        service_id: "",
        preferred_datetime: "",
        problem: "",
        images: [],
      });
      setErrors({});
    } catch (error) {
      console.error("Error submitting form:", error);
      message.error("Something went wrong. Please try again.");
    }
  };

 

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(
          "https://dashboard.workmentogo.ca/getAllServices"
        );
        setServices([{name:'Select service', id:''} , ...(response.data.data || [])]);
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className={`${styles.contactSection} container`}>
      <div className="text-center mb-4">
        <h1 className={styles.heading}>Get In Touch</h1>
        <p className={styles.subText}>We're here to help you 24/7.</p>
      </div>

      <div className={`${styles.formCard} p-4`}>
        <Form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "is-invalid" : ""}
                placeholder="Name"
              />
              {errors.name && (
                <div className="invalid-feedback">{errors.name}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="(123) 456-7890"
                className={errors.phone ? "is-invalid" : ""}
              />
              {errors.phone && (
                <div className="invalid-feedback">{errors.phone}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "is-invalid" : ""}
                placeholder="xyz@email.com"
              />
              {errors.email && (
                <div className="invalid-feedback">{errors.email}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={errors.address ? "is-invalid" : ""}
                placeholder="Address"
              />
              {errors.address && (
                <div className="invalid-feedback">{errors.address}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <Form.Label>Services</Form.Label>
              <Form.Select
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
                className={errors.service_id ? "is-invalid" : ""}
              >
                {loading ? <option>Loading</option>  : services && services?.length === 0 ? (
                  <option>No Services found</option>
                ) : (
                  services?.map((item) => (
                    <option key={item?.id} value={item?.id}>
                      {item?.name}
                    </option>
                  ))
                )}
              </Form.Select>
              {errors.service_id && (
                <div className="invalid-feedback">{errors.service_id}</div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <Form.Label>Select a Date and Time</Form.Label>
              <DatePicker
                showTime
                onChange={onDateChange}
                className={`form-control ${
                  errors.preferred_datetime ? "is-invalid" : ""
                }`}
                style={{ width: "100%" }}
              />
              {errors.preferred_datetime && (
                <div className="invalid-feedback d-block">
                  {errors.preferred_datetime}
                </div>
              )}
            </div>

            <div className="col-12 mb-3">
              <Form.Label>Problem</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="problem"
                value={formData.problem}
                onChange={handleChange}
                placeholder="Describe your issue..."
                className={errors.problem ? "is-invalid" : ""}
              />
              {errors.problem && (
                <div className="invalid-feedback">{errors.problem}</div>
              )}
            </div>

            <UploadFile onUpload={handleFileUpload} />

            <div className="col-12 text-center">
              <Button type="submit" className={styles.submitBtn}>
                Book Services Now
              </Button>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default ContactForm;
