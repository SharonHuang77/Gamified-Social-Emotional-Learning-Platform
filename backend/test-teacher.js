#!/usr/bin/env node

/**
 * Test script for teacher API
 */

console.log("Testing teacher API...");

const testTeacherAPI = async () => {
  try {
    // 1. First, log in as teacher to get token
    const loginResponse = await fetch("http://localhost:3001/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userID: "teacher001",
        password: "password123",
      }),
    });

    const loginData = await loginResponse.json();
    console.log("Login Response:", loginData);

    const token = loginData.data.token;

    // 2. Test fetching student list
    const studentsResponse = await fetch("http://localhost:3001/api/teacher/students", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("Students Response status:", studentsResponse.status);
    const studentsData = await studentsResponse.text();
    console.log("Students Response body:", studentsData);

    // Try to parse as JSON
    try {
      const json = JSON.parse(studentsData);
      console.log("✅ Student list fetched successfully:", json);
    } catch (e) {
      console.log("❌ Response is not valid JSON");
    }
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
};

testTeacherAPI();
