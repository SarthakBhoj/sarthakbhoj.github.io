export function Wallpaper() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#ece8e0] select-none"
    >
      {/* Bespoke Tadao Ando cast-concrete gallery render */}
      <img
        src={`${import.meta.env?.BASE_URL ?? '/'}wallpaper-studio.jpg`}
        alt=""
        className="h-full w-full object-cover object-center"
        draggable={false}
      />

      {/* Restrained directional sunlit veil purely for crisp typography on the left wall */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(92deg, rgba(242,238,230,0.68) 0%, rgba(242,238,230,0.28) 38%, rgba(242,238,230,0.02) 60%, rgba(21,22,24,0.06) 100%)',
        }}
      />

      {/* Subtle architectural datum lines */}
      <div className="absolute inset-x-0 bottom-[74px] h-px bg-[#161719]/12" />
    </div>
  );
}
