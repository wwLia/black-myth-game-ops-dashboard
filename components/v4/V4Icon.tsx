type V4IconProps = {
  name: string;
  className?: string;
};

export function V4Icon({ name, className = "" }: V4IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {renderPath(name)}
    </svg>
  );
}

function renderPath(name: string) {
  switch (name) {
    case "layout":
      return (
        <>
          <rect x="3" y="4" width="18" height="6" rx="2" />
          <rect x="3" y="13" width="8" height="7" rx="2" />
          <rect x="14" y="13" width="7" height="7" rx="2" />
        </>
      );
    case "box":
      return (
        <>
          <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" />
          <path d="m4.5 9 7.5 4 7.5-4" />
          <path d="M12 13v7" />
        </>
      );
    case "chart":
      return (
        <>
          <path d="M4 19V5" />
          <path d="M4 19h17" />
          <path d="M8 15v-4" />
          <path d="M12 15V8" />
          <path d="M16 15v-6" />
        </>
      );
    case "alert":
      return (
        <>
          <path d="M12 4 3.5 19h17L12 4Z" />
          <path d="M12 9v4" />
          <path d="M12 16h.01" />
        </>
      );
    case "package":
      return (
        <>
          <path d="m4 7 8-4 8 4-8 4-8-4Z" />
          <path d="M4 7v10l8 4 8-4V7" />
          <path d="M12 11v10" />
        </>
      );
    case "radar":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 12 18 6" />
          <path d="M12 4v2" />
          <path d="M20 12h-2" />
        </>
      );
    case "message":
      return (
        <>
          <path d="M5 5h14v10H9l-4 4V5Z" />
          <path d="M8 9h8" />
          <path d="M8 12h5" />
        </>
      );
    case "users":
      return (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M16 11a2.5 2.5 0 1 0 0-5" />
          <path d="M18 19a4 4 0 0 0-3-3.8" />
        </>
      );
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v3" />
          <path d="M12 18v3" />
          <path d="M4.2 7.5 6.8 9" />
          <path d="m17.2 15 2.6 1.5" />
          <path d="m19.8 7.5-2.6 1.5" />
          <path d="M6.8 15l-2.6 1.5" />
        </>
      );
    case "file":
      return (
        <>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v5h4" />
          <path d="M9 13h6" />
          <path d="M9 16h4" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4" />
          <path d="M16 3v4" />
          <path d="M4 10h16" />
          <path d="m8 15 2 2 5-5" />
        </>
      );
    case "clipboard":
      return (
        <>
          <path d="M8 5h8" />
          <path d="M9 3h6v4H9V3Z" />
          <path d="M6 5H5v16h14V5h-1" />
          <path d="M8 12h8" />
          <path d="M8 16h5" />
        </>
      );
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="m16 16 4 4" />
        </>
      );
    case "bell":
      return (
        <>
          <path d="M6 10a6 6 0 0 1 12 0v5l2 2H4l2-2v-5Z" />
          <path d="M10 20h4" />
        </>
      );
    case "sun":
      return (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.9 4.9 1.4 1.4" />
          <path d="m17.7 17.7 1.4 1.4" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m4.9 19.1 1.4-1.4" />
          <path d="m17.7 6.3 1.4-1.4" />
        </>
      );
    case "moon":
      return <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 7.5 7.5 0 1 0 20 15.5Z" />;
    case "chevron":
      return <path d="m6 9 6 6 6-6" />;
    default:
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8 12h8" />
        </>
      );
  }
}
