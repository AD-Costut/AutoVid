import { isDemo, DEMO_MESSAGE } from "../../demo/demo";

export function textToSpeech(selectElem, buttonElem, textareaElem) {
  selectElem.innerHTML = "";
  Object.entries(googleVoices).forEach(([voiceKey, voiceLabel], i) => {
    selectElem.options[i] = new Option(voiceLabel, voiceKey);
  });

  buttonElem.onclick = async () => {
    const text = textareaElem.value;
    const voice = selectElem.value;

    if (!text.trim()) {
      alert("Please enter some text.");
      return;
    }

    if (isDemo) {
      alert(DEMO_MESSAGE);
      return;
    }

    try {
      const response = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.REACT_APP_GOOGLE_TTS_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: { text },
            voice: {
              languageCode: "en-US",
              name: voice,
            },
            audioConfig: {
              audioEncoding: "MP3",
            },
          }),
        }
      );

      const data = await response.json();
      const base64Audio = data.audioContent;

      if (!base64Audio) {
        alert("Failed to generate audio.");
        return;
      }

      const audio = new Audio("data:audio/mp3;base64," + base64Audio);
      audio.play();
    } catch (err) {
      console.error("Error generating Google TTS:", err);
      alert("Error generating TTS. Check console for details.");
    }
  };
}

export const googleVoices = {
  "en-US-Wavenet-F": "English Female (Wavenet F)",
  "en-US-Wavenet-D": "English Male (Wavenet D)",
  "en-US-Neural2-J": "English Male (Neural2 J)",
  "en-US-Neural2-F": "English Female (Neural2 F)",
  // "ro-RO-Wavenet-A": "Romanian Male (Wavenet A)",
  // "ro-RO-Wavenet-B": "Romanian Female (Wavenet B)",
};
