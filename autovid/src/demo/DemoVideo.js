import "./DemoVideo.css";

const DemoVideo = () => (
  <div className="demo-video">
    <p className="txt">Watch how it worked:</p>
    <iframe
      src="https://www.youtube-nocookie.com/embed/2LzvZG-jAVc"
      title="AutoVid demo video"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  </div>
);

export default DemoVideo;
