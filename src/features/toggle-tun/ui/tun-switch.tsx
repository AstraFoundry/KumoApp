import { useState } from "react";
import { setStatus, useStatus } from "@/entities/status";
import { Settings } from "@/shared/api/mygo";
import { t } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/errors";
import { Switch } from "@/shared/ui/switch";
import { toastManager } from "@/shared/ui/toast";
import { useGrantTun } from "../model/use-grant-tun";

/**
 * Turns TUN on or off. Without permission, turning it on asks for the
 * permission first and turns TUN on in the same core restart.
 */
export function TunSwitch({ id, onPermissionChange }: { id?: string; onPermissionChange?: () => void | Promise<void> }) {
  const status = useStatus();
  const { grant } = useGrantTun();
  const [pending, setPending] = useState<boolean>();
  const checked = pending ?? status?.tun ?? false;

  async function change(next: boolean) {
    setPending(next);
    try {
      if (next && !(await Settings.get()).tunPermission.granted) {
        await grant({ enable: true, onSettled: onPermissionChange });
        return;
      }
      setStatus(await Settings.setTUN(next));
    } catch (err) {
      toastManager.add({ title: t.tunFailed(), description: errorMessage(err), type: "error" });
    } finally {
      setPending(undefined);
    }
  }

  return <Switch aria-label={t.pageTun()} checked={checked} disabled={!status} id={id} onCheckedChange={change} />;
}
