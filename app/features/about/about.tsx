"use client";
import { useRef } from "react";
import { IoCloseSharp } from "react-icons/io5";
import "./about.scss";

export const About = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className="button button--ghost"
        onClick={() => dialogRef.current?.showModal()}
      >
        Om verktøyet
      </button>

      <dialog
        ref={dialogRef}
        className="modal about"
        aria-labelledby="about-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <button
          type="button"
          className="about__close"
          aria-label="Lukk dialogen"
          onClick={() => dialogRef.current?.close()}
        >
          <IoCloseSharp aria-hidden="true" />
        </button>

        <h2 id="about-title">Om qr-kode.app</h2>
        <p>
          qr-kode.app er en gratis, norsk QR-kodegenerator. Alt skjer i
          nettleseren din: innholdet du skriver inn sendes aldri til noen
          server, og koden du lager kan brukes fritt - også kommersielt.
        </p>
        <p>
          Verktøyet er laget av{" "}
          <a
            href="https://stianlarsen.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Stian Larsen
          </a>{" "}
          og er søsterverktøyet til{" "}
          <a
            href="https://strek-kode.no"
            target="_blank"
            rel="noopener noreferrer"
          >
            strek-kode.no
          </a>
          , som lager strekkoder i formater som EAN-13 og CODE128.
        </p>
      </dialog>
    </>
  );
};
