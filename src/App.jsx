import React, { useState, useRef } from "react";
import { PDFDocument } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist";
import { saveAs } from "file-saver";
import { Document, Packer, Paragraph } from "docx";
import * as XLSX from "xlsx";
import Tesseract from "tesseract.js";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function LenikaPDFStudio() {
  const [pdfFile, setPdfFile] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const fileInputRef = useRef();

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) setPdfFile(file);
  };

  const convertToWord = async () => {
    if (!pdfFile) return alert("Upload PDF first");

    const arrayBuffer = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let paragraphs = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(" ");
      paragraphs.push(new Paragraph(text));
    }

    const doc = new Document({
      sections: [{ children: paragraphs }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "lenika-converted.docx");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "30px",
        background: darkMode ? "#111" : "#f3f4f6",
        color: darkMode ? "#fff" : "#000",
        fontFamily: "Arial",
      }}
    >
      <h1 style={{ textAlign: "center" }}>✨ LENIKA PDF STUDIO ✨</h1>

      <button
        onClick={() => setDarkMode(!darkMode)}
        style={{ marginBottom: "20px" }}
      >
        Toggle Dark Mode
      </button>

      <br />

      <input
        type="file"
        accept="application/pdf"
        ref={fileInputRef}
        onChange={handleFileUpload}
      />

      <br /><br />

      <button onClick={convertToWord}>
        Convert PDF → Word
      </button>
    </div>
  );
}