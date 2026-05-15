This project is an AI-based email reply assistant that works inside Gmail using a Chrome Extension and a Spring Boot backend. The goal of this project is to automatically generate professional email responses and insert them directly into the Gmail reply box.

The project focuses on real-world integration between a browser extension and a backend service.

Project Structure

The project is divided into two main parts:

1. Chrome Extension
2. Spring Boot Backend

The Chrome Extension handles Gmail interaction, while the Spring Boot application processes the email content and generates responses.

Chrome Extension

Folder: email-writer-extension

The Chrome extension runs inside Gmail and is responsible for capturing email content and displaying the generated reply.

Key Files

manifest.json
Defines extension configuration, permissions, and access to Gmail and backend APIs.

content.js
Injected into Gmail pages.
Reads email content, sends it to the backend API, and inserts the generated response into the reply editor.

Responsibilities

. Works directly in Gmail UI

. No page reload required

. Sends and receives data using REST APIs

. Spring Boot Backend

Folder: email-writer-sb
The backend is built using Spring Boot and provides an API for generating email responses.

Key Components

EmailWriterSbApplication.java
Main class to start the Spring Boot application.

EmailGeneratorController.java
Exposes REST endpoint to receive email content from the extension.

EmailGeneratorService.java
Contains the core logic for generating email replies.

EmailRequest.java
Request model used to transfer email data.

API Endpoint
POST /generate

Request
{
  "emailContent": "Please share the project update by tomorrow."
}

Response
Sure, I will share the project update with you by tomorrow.

How to Run
Backend
Open the backend project
Run the application:
mvn spring-boot:run

Backend runs on http://localhost:8080

Chrome Extension

Open Chrome → chrome://extensions

Enable Developer Mode

Click Load unpacked

Select the email-writer-extension folder

Open Gmail and start replying to emails

Tech Stack
.Java
.Spring Boot
.REST APIs
.JavaScript
.Chrome Extension (Manifest V3)
.Maven.....
