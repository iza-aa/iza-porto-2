"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { decodeImageFile, validateImageFile } from "@/engine/browser-image";

import { FieldCanvas } from "./field-canvas";

export function GeneratorStudio() {
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [phrase, setPhrase] = useState("Every image has a language");
  const [columns, setColumns] = useState(84);
  const [contrast, setContrast] = useState(1.15);
  const [invert, setInvert] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    return () => bitmap?.close();
  }, [bitmap]);

  const handleRenderError = useCallback((message: string) => {
    setError(message);
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    setError(null);

    if (!file) {
      setBitmap(null);
      setFileName(null);
      return;
    }

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setBitmap(null);
      setFileName(null);
      setError(validation.message);
      return;
    }

    setLoading(true);
    try {
      const nextBitmap = await decodeImageFile(file);
      if (requestId.current !== currentRequest) {
        nextBitmap.close();
        return;
      }

      setBitmap(nextBitmap);
      setFileName(file.name);
    } catch (nextError) {
      if (requestId.current === currentRequest) {
        setBitmap(null);
        setFileName(null);
        setError(
          nextError instanceof Error
            ? nextError.message
            : "The image could not be opened.",
        );
      }
    } finally {
      if (requestId.current === currentRequest) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="studio-workbench" aria-label="TYPEFIELD generator">
      <div className="preview-stage">
        <FieldCanvas
          bitmap={bitmap}
          phrase={phrase}
          columns={columns}
          contrast={contrast}
          invert={invert}
          onError={handleRenderError}
        />
        {!bitmap && (
          <div className="preview-empty" aria-hidden="true">
            <span>Image</span>
            <strong>{loading ? "Building the field" : "Your words will appear here"}</strong>
          </div>
        )}
        {fileName && <p className="preview-file">{fileName}</p>}
      </div>

      <form className="studio-controls" onSubmit={(event) => event.preventDefault()}>
        <div className="control-group upload-control">
          <label className="control-label" htmlFor="image-upload">
            Choose image
          </label>
          <input
            id="image-upload"
            className="file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby={error ? "image-upload-error" : "image-upload-help"}
            onChange={handleFileChange}
          />
          <p className="control-help" id="image-upload-help">
            JPG, PNG, or WebP. Maximum 20MB.
          </p>
          {error && (
            <p className="control-error" id="image-upload-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="field-phrase">
            Words in your image
          </label>
          <textarea
            id="field-phrase"
            rows={3}
            value={phrase}
            onChange={(event) => setPhrase(event.target.value)}
          />
        </div>

        <div className="control-row">
          <div className="control-heading">
            <label htmlFor="field-density">Density</label>
            <output htmlFor="field-density">{columns}</output>
          </div>
          <input
            id="field-density"
            type="range"
            min="24"
            max="160"
            step="1"
            value={columns}
            onChange={(event) => setColumns(Number(event.target.value))}
          />
        </div>

        <div className="control-row">
          <div className="control-heading">
            <label htmlFor="field-contrast">Contrast</label>
            <output htmlFor="field-contrast">{contrast.toFixed(2)}</output>
          </div>
          <input
            id="field-contrast"
            type="range"
            min="0.5"
            max="2"
            step="0.05"
            value={contrast}
            onChange={(event) => setContrast(Number(event.target.value))}
          />
        </div>

        <label className="toggle-control" htmlFor="field-invert">
          <span>Invert tonal mapping</span>
          <input
            id="field-invert"
            type="checkbox"
            checked={invert}
            onChange={(event) => setInvert(event.target.checked)}
          />
        </label>

        <p className="privacy-note">Your image stays in your browser.</p>
      </form>
    </section>
  );
}
