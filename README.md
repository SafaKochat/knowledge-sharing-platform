# Knowledge Sharing Platform

A collaborative web platform designed to facilitate knowledge sharing, communication, and learning within organizations.

The platform enables employees to publish technical resources, share tutorials and useful links, interact through comments and reactions, communicate in real time, and receive personalized content recommendations powered by Artificial Intelligence.

## Overview

Many organizations struggle with scattered information, fragmented communication channels, and the loss of valuable knowledge over time.

This platform centralizes knowledge sharing and collaboration by providing:

- Content publishing and management
- User role management
- Real-time messaging
- Advanced content search
- AI-powered recommendations
- Multilingual support
- Notifications system
- Content moderation tools

## Features

### Authentication & Security

- Secure login and registration
- Invitation-based onboarding
- Password reset using OTP
- Role-based access control

### Content Management

- Create, edit, and delete articles
- Upload documents and resources
- Content categorization
- Favorites system

### User Interaction

- Likes and reactions
- Comments and replies
- Notifications
- User profiles

### Real-Time Communication

- One-to-one messaging
- Group conversations
- WebSocket-based communication
- Persistent chat history

### AI Recommendation System

The platform includes a hybrid recommendation engine that combines:

- Semantic content analysis
- User interaction history
- Language preferences
- Similarity search using FAISS

Recommendations are generated using multilingual embeddings and personalized user profiles.

### Semantic Search Engine

- Multilingual search support
- Typo tolerance
- Semantic similarity matching
- Fast retrieval using FAISS

## System Architecture

Frontend:
- Vue.js
- TypeScript
- Axios

Backend:
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL

AI Services:
- Flask
- Sentence Transformers
- FAISS
- NLP Processing

Communication:
- REST APIs
- WebSockets

## Technology Stack

| Layer | Technologies |
|---------|-------------|
| Frontend | Vue.js, TypeScript |
| Backend | Spring Boot, Java |
| Database | MySQL |
| AI Engine | Python, Flask |
| NLP | Sentence Transformers |
| Recommendation | FAISS, Neural Collaborative Filtering |
| Real-Time Chat | WebSocket |
| Version Control | Git, GitHub |

## Recommendation Engine Workflow

1. Collect user interactions
2. Build user preference profile
3. Generate multilingual embeddings
4. Perform semantic similarity search
5. Apply language preference weighting
6. Return personalized recommendations

## Project Structure

