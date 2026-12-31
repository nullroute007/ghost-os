import { WarRoomShell } from "./desktop/warroom/WarRoomShell";
﻿import { GhostDesktopWorkspace } from './desktop/components/GhostDesktopWorkspace';

export default function App() {
  return (
    <WarRoomShell>
      <GhostDesktopWorkspace />
    </WarRoomShell>
  );
}
