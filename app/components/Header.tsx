"use client";
import { useEffect, useState } from "react";

type HeaderProps = {
    showSecret?: boolean;
    onSecretClick?: () => void;
}

const clickTimeout = 3000; // 3 seconds

export default function Header({ showSecret, onSecretClick }: HeaderProps) {
    const [clickCount, setClickCount] = useState(0);

    useEffect(() => {
        if (clickCount === 1) {
            const timer = setTimeout(() => setClickCount(0), clickTimeout);
            return () => clearTimeout(timer);
        }
        if (clickCount >= 2) {
            if (onSecretClick) onSecretClick();
            setClickCount(0);
        }
    }, [clickCount]);

    return(
      <div className="flex items-end justify-between text-black dark:text-white mb-8">
        <a href="/">
          <h1 className="text-4xl">
            cuatrodos
          </h1>
        </a>
        {showSecret && (
            <p onClick={() => setClickCount((c) => c + 1)} title="" >
            fotografia y video
            </p>
        )}
      </div>
    );
}