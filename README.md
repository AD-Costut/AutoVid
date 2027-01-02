<div align="center">

<img src="docs/images/banner.svg" alt="AutoVid: type an idea and get a finished video with a script, voice and subtitles" width="100%">

<br>

![React](https://img.shields.io/badge/React-19-6A55FF?style=for-the-badge&logo=react&logoColor=white&labelColor=05082B)
![Node.js](https://img.shields.io/badge/Node.js-Express-6A55FF?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=05082B)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-6A55FF?style=for-the-badge&logo=mongodb&logoColor=white&labelColor=05082B)
![Python](https://img.shields.io/badge/Python-Whisper-6A55FF?style=for-the-badge&logo=python&logoColor=white&labelColor=05082B)
![FFmpeg](https://img.shields.io/badge/FFmpeg-video-6A55FF?style=for-the-badge&logo=ffmpeg&logoColor=white&labelColor=05082B)

<p align="center">
<a href="https://www.youtube.com/watch?v=2LzvZG-jAVc"><img src="docs/images/btn-demo.svg" height="38" alt="Watch the full demo"></a>
<a href="https://ad-costut.github.io/AutoVid/"><img src="docs/images/btn-online.svg" height="38" alt="Try it online"></a>
<a href="#how-it-works"><img src="docs/images/btn-how.svg" height="38" alt="How it works"></a>
<a href="#run-it-locally"><img src="docs/images/btn-run.svg" height="38" alt="Run it locally"></a>
<a href="#api"><img src="docs/images/btn-api.svg" height="38" alt="API"></a>
</p>

</div>

## See it work

<div align="center">

<a href="https://www.youtube.com/watch?v=2LzvZG-jAVc"><img src="docs/images/demo.gif" alt="Typing an idea in AutoVid, waiting for the video, then watching it with word-by-word subtitles" width="800"></a>

<sub>The real app. Typing is sped up and most of the waiting is cut.</sub>

</div>

In the **[online demo](https://ad-costut.github.io/AutoVid/)** you can log in with any email and password and look around. The APIs behind it are no longer connected, so it does not generate new videos.

## Three kinds of video

<table>
<tr>
<td width="33%" valign="top">
<img src="docs/images/example-reddit.jpg" alt="Reddit Story: one yellow word over a video of the Earth at night">
<h3>Reddit Story</h3>
A narrated story, with each word on screen as it is spoken.
<br><br>
<b>Script:</b> AI or yours<br>
<b>Background:</b> a video, preset or uploaded
</td>
<td width="33%" valign="top">
<img src="docs/images/example-slideshow.jpg" alt="Slide Show: a stock clip of a phone with a subtitle">
<h3>Slide Show</h3>
Narration over stock clips that follow what is being said.
<br><br>
<b>Script:</b> AI or yours<br>
<b>Background:</b> found on Pexels, about every 6 seconds
</td>
<td width="33%" valign="top">
<img src="docs/images/example-quiz.jpg" alt="Quiz: a question with three answers over question marks">
<h3>Quiz</h3>
Three multiple-choice questions, read aloud with their answers.
<br><br>
<b>Script:</b> AI<br>
<b>Background:</b> an image, preset or uploaded
</td>
</tr>
</table>

**For every video** you choose 16:9 or 9:16 (Shorts, Reels, TikTok) and one of four English voices, which you can hear first. An idea can have 250 characters, and your own script 4,500. Finished videos stay in your history, ready to watch, download or delete.

## How it works

Pink boxes are outside services. Blue boxes are AutoVid itself and the tools that run with it.

<img src="docs/images/architecture.svg" alt="The React website talks to the Node.js server. The server uses Together AI for the script, Google for the voice, Whisper for subtitles, Pexels for clips, FFmpeg for editing, Cloudinary for storage and MongoDB for data" width="100%">

- **Subtitles match the voice:** Whisper listens to the audio and times every word.
- **Clips match the story:** spaCy picks a keyword from about every 6 seconds of speech, and Pexels finds a video for it.
- **Quizzes stay readable:** the words are grouped back into full questions and answers.

## Built with

| Part | Technologies |
|---|---|
| **Website** | React 19, React Router, Google OAuth |
| **Server** | Node.js, Express 5, JWT, Swagger |
| **Data and storage** | MongoDB with Mongoose, Cloudinary |
| **Script, voice and clips** | Together AI (Llama 3.1 8B), Google Cloud Text-to-Speech, Pexels |
| **Subtitles and editing** | faster-whisper, spaCy, FFmpeg |

## Run it locally

You need:

- **Node.js** and **Python 3**
- **[FFmpeg](https://ffmpeg.org/download.html)**, available on your `PATH`
- **A MongoDB database**
- **Your own API keys** for the services in step 2

**1. Get the code and install the backend**

```bash
git clone https://github.com/AD-Costut/AutoVid.git
cd AutoVid/backend
npm install
pip install faster-whisper spacy
python -m spacy download en_core_web_sm
```

**2. Add your keys**

Copy `backend/.env.example` to `backend/.env` and fill it in. Keep `PORT=5000`, because the website uses that address.

| Variable | Used for |
|---|---|
| `MONGO_URI` | MongoDB connection |
| `JWT_SECRET` | Signing login tokens. Use a long random text |
| `GOOGLE_CLIENT_ID` | Checking Google sign-in. Use the same client ID as the website |
| `TOGETHER_API_KEY` | Writing scripts |
| `GOOGLE_TEXT_TO_SPEECH_API` | The voice |
| `PEXELS_API_KEY` | Slide Show clips |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Storing videos |

**3. Start the backend**

```bash
npm start
```

**4. Start the website**, in a second terminal opened in the `AutoVid` folder

```bash
npm install
cd autovid
npm install
npm start
```

Both `npm install` commands are needed. The website opens at `http://localhost:3000`.

**Optional**

- **Listen button:** copy `autovid/.env.example` to `autovid/.env.local`, add a Google Cloud Text-to-Speech key and restart the website.
- **Google sign-in:** replace the client ID in `autovid/src/App.js`, `autovid/src/index.js` and `autovid/src/pages/login/Login.js` with your own, and put it in `GOOGLE_CLIENT_ID` too.

> [!WARNING]
> Never commit `.env` or `.env.local`. They hold your private keys.

## API

With the backend running, you can try every route at `http://localhost:5000/api-docs`.

| Method | Route | What it does |
|---|---|---|
| `POST` | `/auth/register` | Creates an account |
| `POST` | `/auth/login` | Logs in and returns a token |
| `POST` | `/auth/google-login` | Logs in with Google |
| `GET` | `/auth/is-admin` 🔒 | Checks whether the user is an admin |
| `POST` | `/chat/completions` 🔒 | Generates a video |
| `GET` | `/api/chatHistory/:userId` 🔒 | Lists your videos |
| `POST` | `/api/chatHistory` 🔒 | Saves a video to the history |
| `DELETE` | `/api/chatHistory/:id` 🔒 | Deletes one of your videos |

🔒 needs an `Authorization: Bearer <token>` header.

## Project files

```text
AutoVid/
├── autovid/src/                 the website
│   ├── navigation-bar/          top menu
│   └── pages/
│       ├── login/               login, register, protected pages
│       └── promt to video/      chat, video options, history
├── backend/                     the server
│   ├── app.js                   start here
│   └── public/src/
│       ├── controllers/         login, video and history routes
│       ├── models/              users and videos in MongoDB
│       ├── python/              Whisper.py (subtitles), Ner.py (keywords)
│       └── utils/               script, voice, clips, rendering, storage
└── docs/images/                 the pictures on this page
```

The backend started in its own repository, [AutoVid-Backend](https://github.com/AD-Costut/AutoVid-Backend), where you can still see its history.
