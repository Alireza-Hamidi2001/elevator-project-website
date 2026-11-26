import { FaDownload } from "react-icons/fa";

function ResumeFile() {
    return (
        <a
            href="./../api/download"
            download="resume.pdf"
            className="flex gap-2 items-center"
        >
            <FaDownload />
            دانلود رزومه
        </a>
    );
}

export default ResumeFile;
