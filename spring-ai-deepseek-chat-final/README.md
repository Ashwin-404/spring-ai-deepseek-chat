# Spring AI DeepSeek Chat Assistant

A lightweight full-stack AI chat application built with Spring Boot, Spring AI, Ollama, DeepSeek and MySQL. The frontend is plain HTML, CSS and JavaScript and is served by Spring Boot from the same application.

## Features

- Chat with a locally running Ollama model.
- Java tutor, SQL tutor and general assistant modes.
- Persistent conversation memory using Spring AI JDBC chat memory and MySQL.
- Load recent conversation history.
- Clear the current conversation.
- Backend health endpoint.
- Responsive browser-based chat UI.

## Requirements

- JDK 26 (or the Java version configured in `pom.xml`).
- Maven 3.9+ (or use the Maven wrapper if you add one).
- MySQL 8.x running locally.
- Ollama installed and running.
- The Ollama model configured below.

## 1. Prepare Ollama

Start Ollama and check your installed model:

```bash
ollama list
```

The default configured model is `deepseek-r1-8k`. If you have not created it, create a `Modelfile` containing:

```dockerfile
FROM deepseek-r1:7b
PARAMETER num_ctx 8192
```

Then run:

```bash
ollama create deepseek-r1-8k -f Modelfile
ollama run deepseek-r1-8k
```

Keep Ollama running. If your installed model has a different name, set `OLLAMA_MODEL` or update `spring.ai.ollama.chat.model` in `application.properties`.

## 2. Prepare MySQL

Create the database:

```sql
CREATE DATABASE spring_ai_chat;
```

The application is configured for MySQL user `root` and password `password` as a local development default. Change the password in `application.properties` or set the `DB_PASSWORD` environment variable before running. Do not commit real database passwords to GitHub.

Spring AI's JDBC chat-memory repository is configured to initialise its required tables automatically.

## 3. Run the application

From the project root:

```bash
mvn clean spring-boot:run
```

Or open the folder in IntelliJ IDEA, allow Maven to load dependencies, and run `SpringAiDeepseekChatApplication`.

Open the frontend:

```text
http://localhost:8080/
```

Health endpoint:

```text
http://localhost:8080/api/health
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/chat` | Send a message to the AI |
| GET | `/api/chat/{conversationId}/history` | Retrieve conversation history |
| DELETE | `/api/chat/{conversationId}` | Clear conversation memory |
| GET | `/api/health` | Check application status |

### Example chat request

```json
{
  "conversationId": "chat-demo-01",
  "role": "java",
  "message": "Explain inheritance in Java with an example."
}
```

Allowed roles: `java`, `sql`, `general`. Any other role uses the default helpful assistant prompt.

## Troubleshooting

- **Connection refused to Ollama:** Start Ollama and check `http://localhost:11434`.
- **Model not found:** Run `ollama list` and make sure `OLLAMA_MODEL` matches an installed model exactly.
- **MySQL connection error:** Confirm MySQL is running, the database exists, and the username/password are correct.
- **Context-size error:** Start a fresh conversation using **New conversation**. A local 7B model can still have a practical context limit; avoid sending very large prompts or long histories.
- **Port 8080 already in use:** Stop the other process or change `server.port` in `application.properties`.

## Project structure

```text
src/main/java/com/ashwin/springaideepseek/
├── SpringAiDeepseekChatApplication.java
├── config/
│   ├── ChatConfig.java
│   └── PromptConfig.java
├── controller/
│   ├── ChatController.java
│   └── HealthController.java
└── dto/
    ├── ChatHistoryResponse.java
    ├── ChatRequest.java
    └── ChatResponse.java

src/main/resources/
├── application.properties
└── static/
    ├── index.html
    ├── styles.css
    └── app.js
```

## Notes

This version intentionally leaves out conversation summarisation and vector-database/RAG features to keep the application lighter and simpler to run locally.
