import { useState } from "react";
import { Settings } from "@/shared/api/mygo";
import { t } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/errors";
import { toastManager } from "@/shared/ui/toast";

interface GrantOptions {
  /** Turns TUN on in the same restart once permission is granted. */
  enable?: boolean;
  /** Runs after every attempt, granted or not, so callers can reload. */
  onSettled?: () => void | Promise<void>;
}

/**
 * Grants the core permission to create a TUN device. The backend stops a
 * running core, asks for the password and starts the core again, so this
 * works whether Mihomo is running or not.
 */
export function useGrantTun() {
  const [granting, setGranting] = useState(false);

  async function grant(options: GrantOptions = {}): Promise<boolean> {
    setGranting(true);
    try {
      const permission = await Settings.grantTUN(options.enable ?? false);
      if (permission.granted) toastManager.add({ title: t.tunGranted(), type: "success" });
      return permission.granted;
    } catch (err) {
      toastManager.add({
        title: t.tunGrantFailed(),
        description: errorMessage(err),
        type: "error",
        actionProps: { children: t.tunTryAgain(), onClick: () => void grant(options) },
      });
      return false;
    } finally {
      setGranting(false);
      await options.onSettled?.();
    }
  }

  return { grant, granting };
}
