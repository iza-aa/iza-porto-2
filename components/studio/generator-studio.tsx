"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { decodeImageFile, validateImageFile } from "@/engine/browser-image";

import { FieldCanvas } from "./field-canvas";
import { focusGlow, useStudioMotion, type StudioPhase } from "./studio-motion";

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
  const rootRef = useRef<HTMLElement | null>(null);
  const uploadLabelRef = useRef<HTMLLabelElement | null>(null);

  const phase: StudioPhase = loading ? "loading" : bitmap ? "ready" : "empty";
  useStudioMotion({ rootRef, phase, hasError: Boolean(error) });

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
    <section className="studio-workbench" aria-label="TYPEFIELD generator" ref={rootRef}>
      <div className="preview-stage" data-gsap="studio-preview-stage">
        <FieldCanvas
          bitmap={bitmap}
          phrase={phrase}
          columns={columns}
          contrast={contrast}
          invert={invert}
          onError={handleRenderError}
        />
        <div className="preview-empty" data-gsap="studio-preview-empty" aria-hidden="true">
          <span>Image</span>
          <strong>Your words will appear here</strong>
        </div>
        <div className="preview-empty" data-gsap="studio-preview-loading" aria-hidden="true">
          <span>Image</span>
          <strong>Building the field</strong>
        </div>
        {fileName && <p className="preview-file">{fileName}</p>}
      </div>

      <form className="studio-controls" onSubmit={(event) => event.preventDefault()}>
        <div className="control-group upload-control" data-gsap="studio-upload-control">
          <label
            className="control-label"
            htmlFor="image-upload"
            data-gsap="studio-upload-input-focus"
            ref={uploadLabelRef}
          >
            Choose image
          </label>
          <input
            id="image-upload"
            className="file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-describedby={error ? "image-upload-error" : "image-upload-help"}
            onChange={handleFileChange}
            onFocus={() => focusGlow(uploadLabelRef.current, true)}
            onBlur={() => focusGlow(uploadLabelRef.current, false)}
          />
          <p className="control-help" id="image-upload-help">
            JPG, PNG, or WebP. Maximum 20MB.
          </p>
          {error && (
            <p
              className="control-error"
              id="image-upload-error"
              role="alert"
              data-gsap="studio-upload-error"
            >
              {error}
            </p>
          )}
        </div>

        <div className="control-group" data-gsap="studio-phrase-control">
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

        <div className="control-row" data-gsap="studio-control-density">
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

        <div className="control-row" data-gsap="studio-control-contrast">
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

        <label className="toggle-control" htmlFor="field-invert" data-gsap="studio-control-invert">
          <span>Invert tonal mapping</span>
          <input
            id="field-invert"
            type="checkbox"
            checked={invert}
            onChange={(event) => setInvert(event.target.checked)}
          />
        </label>

        <p className="privacy-note" data-gsap="studio-privacy-note">
          Your image stays in your browser.
        </p>
      </form>
    </section>
  );
}
