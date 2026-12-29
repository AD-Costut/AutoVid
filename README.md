# AutoVid

AutoVid is a web app that turns a short text prompt into a finished video with a script, voice-over and subtitles. It makes three kinds of YouTube-style videos: **Quiz**, **Slide Show** and **Reddit Story**.

[![Watch the AutoVid demo](docs/images/result.png)](https://www.youtube.com/watch?v=2LzvZG-jAVc)

**[▶ Watch the demo on YouTube](https://www.youtube.com/watch?v=2LzvZG-jAVc)**

This repository contains both parts of the project: the React website in `autovid/` and the Node.js API that generates the videos in `backend/`. The backend was moved here from its original repository, **[AutoVid-Backend](https://github.com/AD-Costut/AutoVid-Backend)**.

**[Try the online demo](https://ad-costut.github.io/AutoVid/)**. Log in with any email and password. The APIs are no longer connected, so you can look around but not generate videos.

## Features

- **AI or your own script:** describe an idea in up to 250 characters, or paste a script of up to 4,500.
- **Two formats:** 16:9 for regular videos and 9:16 for Shorts, Reels and TikTok.
- **Four English voices**, which you can listen to before generating.
- **Automatic subtitles**, timed to each spoken word.
- **Backgrounds:** use a preset or upload your own.
- **Accounts:** sign in with email and password or with Google.
- **History:** watch, download or delete the videos you made before.
- **Profanity filter** that blocks a prompt before it is sent.

![Choosing the options for a video](docs/images/create-video.png)

## Video types

| Type | What you get | Script | Background |
|---|---|---|---|
| **Quiz** | 3 multiple-choice questions with answers | AI | Image |
| **Slide Show** | Narration over stock clips that change about every 6 seconds | AI or yours | Found automatically on Pexels |
| **Reddit Story** | A narrated story with word-by-word subtitles | AI or yours | Video |

| Reddit Story | Slide Show | Quiz |
|---|---|---|
| ![Reddit Story video](docs/images/example-reddit.jpg) | ![Slide Show video](docs/images/example-slideshow.jpg) | ![Quiz video](docs/images/example-quiz.jpg) |

## How it works

1. **Script:** Llama 3.1 8B, through Together AI, writes a script for the chosen video type.
2. **Voice:** Google Cloud Text-to-Speech reads the script.
3. **Subtitles:** Whisper listens to the audio and returns the time of every word.
4. **Visuals:** for a Slide Show, spaCy finds a keyword in each 6-second part of the script, and Pexels provides a matching clip.
5. **Video:** FFmpeg combines the visuals, voice and subtitles.
6. **Storage:** the video is uploaded to Cloudinary and added to the user's history in MongoDB.

![Architecture](docs/images/architecture.png)

## Built with

| Part | Technologies |
|---|---|
| Website | React 19, React Router, Google OAuth |
| API | Node.js, Express 5, JWT, Swagger |
| Data and storage | MongoDB with Mongoose, Cloudinary |
| Script, voice and clips | Together AI, Google Cloud Text-to-Speech, Pexels |
| Media processing | FFmpeg, faster-whisper, spaCy (Python) |

## Run it locally

You need Node.js, Python 3, [FFmpeg](https://ffmpeg.org/download.html) on your `PATH`, and a MongoDB database.

```bash
git clone https://github.com/AD-Costut/AutoVid.git
cd AutoVid
```

### 1. Start the backend

```bash
cd backend
npm install
pip install faster-whisper spacy
python -m spacy download en_core_web_sm
```

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Used for |
|---|---|
| `MONGO_URI` | MongoDB connection |
| `JWT_SECRET` | Signing login tokens |
| `TOGETHER_API_KEY` | Script generation |
| `GOOGLE_TEXT_TO_SPEECH_API` | Voice-over |
| `PEXELS_API_KEY` | Slide Show clips |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Video storage |

Keep `PORT=5000`, because the website uses that address. Then start the API:

```bash
npm start
```

### 2. Start the website

In a second terminal, from the `AutoVid` folder:

```bash
npm install
cd autovid
npm install
npm start
```

The website opens at `http://localhost:3000`. Both `npm install` commands are needed.

For the **Listen** button, copy `autovid/.env.example` to `autovid/.env.local`, add a Google Cloud Text-to-Speech key and restart the website. To use Google sign-in with your own project, replace the client ID in `autovid/src/App.js` and `autovid/src/index.js`.

Never commit `.env` or `.env.local`.

## API

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Sign in and get a token, valid for 1 hour |
| `POST` | `/auth/google-login` | Sign in with Google |
| `GET` | `/auth/is-admin` | Check whether the user is an admin |
| `POST` | `/chat/completions` | Generate a video |
| `GET` | `/api/chatHistory/:userId` | List a user's videos |
| `POST` | `/api/chatHistory` | Save a video to the history |
| `DELETE` | `/api/chatHistory/:id` | Delete a video |

`/chat/completions` and `/auth/is-admin` need an `Authorization: Bearer <token>` header. Interactive Swagger documentation is at `http://localhost:5000/api-docs`.

## Project structure

```text
autovid/src/               React website
├── navigation-bar/        Top menu
└── pages/
    ├── Home, about, services, contact us
    ├── login/             Login, register and protected route
    └── promt to video/    Chat page, video options, history and API calls

backend/                   Node.js API
├── app.js                 Server start
├── swagger.js             API documentation
└── public/src/
    ├── controllers/       Login, video generation and history routes
    ├── models/            MongoDB models
    ├── python/            Subtitles (Whisper) and keywords (spaCy)
    └── utils/             Script, voice, clips, rendering and storage
```
