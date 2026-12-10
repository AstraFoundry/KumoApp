import { CheckCircle2Icon, ShieldIcon } from "lucide-react";
import { useStatus } from "@/entities/status";
import { useCoreSettings } from "@/features/edit-core-settings";
import { TunSwitch, useGrantTun } from "@/features/toggle-tun";
import type { TUNSettings } from "@/shared/api/mygo";
import { t } from "@/shared/i18n";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { ApplyBar } from "@/shared/ui/apply-bar";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { ListEditor } from "@/shared/ui/list-editor";
import { NumberInput } from "@/shared/ui/number-input";
import { OptionSelect } from "@/shared/ui/option-select";
import { PageBody, Section } from "@/shared/ui/page-body";
import { SettingRow, SettingsGroup } from "@/shared/ui/settings";
import { Switch } from "@/shared/ui/switch";
import { PageHeader } from "@/widgets/page-header";

export function TunPage() {
  const status = useStatus();
  const form = useCoreSettings();
  const { grant, granting } = useGrantTun();
  const tun = form.draft?.tun;
  const permission = form.stored?.tunPermission;
  const set = (patch: Partial<TUNSettings>) => form.edit((d) => ({ ...d, tun: { ...d.tun, ...patch } }));

  const running = status?.state === "running";

  return (
    <>
      <PageHeader id="tun" />
      <PageBody>
        {permission &&
          (permission.granted ? (
            <Alert variant="success">
              <CheckCircle2Icon aria-hidden="true" />
              <AlertTitle>{t.tunPermissionOK()}</AlertTitle>
              <AlertDescription>{t.tunPermissionMethod(permission.method ?? "")}</AlertDescription>
            </Alert>
          ) : (
            <Alert variant="info">
              <ShieldIcon aria-hidden="true" />
              <AlertTitle>{t.tunPermissionNeeded()}</AlertTitle>
              <AlertDescription>{granting ? t.tunGranting() : running ? t.tunPermissionRestartHint() : t.tunPermissionHint()}</AlertDescription>
              <AlertAction>
                <Button loading={granting} onClick={() => grant({ onSettled: form.reload })} size="sm">
                  {running ? t.tunGrantRestart() : t.tunGrant()}
                </Button>
              </AlertAction>
            </Alert>
          ))}
        <SettingsGroup>
          <SettingRow description={t.heroTunDetail()} htmlFor="tun-switch" label={t.tunUse()}>
            <TunSwitch id="tun-switch" onPermissionChange={form.reload} />
          </SettingRow>
        </SettingsGroup>
        {tun && (
          <Section description={t.tunAdvancedHint()} title={t.tunAdvanced()}>
            <SettingsGroup>
              <SettingRow description={tun.stack === "mips" ? t.tunStackMipsHint() : undefined} label={t.tunStack()}>
                <OptionSelect
                  label={t.tunStack()}
                  onChange={(stack) => set({ stack })}
                  options={[
                    { value: "mips", label: "MIPS" },
                    { value: "mixed", label: "Mixed" },
                    { value: "gvisor", label: "gVisor" },
                    { value: "system", label: "System" },
                  ]}
                  value={tun.stack}
                />
              </SettingRow>
              <SettingRow description={t.tunAutoRouteHint()} label={t.tunAutoRoute()}>
                <Switch checked={tun.autoRoute} onCheckedChange={(autoRoute) => set({ autoRoute })} />
              </SettingRow>
              <SettingRow label={t.tunAutoDetect()}>
                <Switch checked={tun.autoDetectInterface} onCheckedChange={(autoDetectInterface) => set({ autoDetectInterface })} />
              </SettingRow>
              <SettingRow description={t.tunStrictHint()} label={t.tunStrict()}>
                <Switch checked={tun.strictRoute} onCheckedChange={(strictRoute) => set({ strictRoute })} />
              </SettingRow>
              <SettingRow description={t.tunAutoRedirectHint()} label={t.tunAutoRedirect()}>
                <Switch checked={tun.autoRedirect} onCheckedChange={(autoRedirect) => set({ autoRedirect })} />
              </SettingRow>
              <SettingRow label={t.tunDisableICMP()}>
                <Switch checked={tun.disableICMPForwarding} onCheckedChange={(disableICMPForwarding) => set({ disableICMPForwarding })} />
              </SettingRow>
              <SettingRow label="MTU">
                <NumberInput label="MTU" max={9000} min={576} onChange={(mtu) => set({ mtu })} value={tun.mtu} />
              </SettingRow>
              <SettingRow description={t.tunDeviceHint()} label={t.tunDevice()}>
                <Input className="w-32 font-mono" onChange={(e) => set({ device: e.target.value })} placeholder="utun1024" size="sm" value={tun.device ?? ""} />
              </SettingRow>
              <SettingRow description={t.tunHijackHint()} label={t.tunHijack()} stacked>
                <ListEditor onChange={(dnsHijack) => set({ dnsHijack })} value={tun.dnsHijack} />
              </SettingRow>
              <SettingRow description={t.tunExcludeHint()} label={t.tunExclude()} stacked>
                <ListEditor onChange={(routeExcludeAddress) => set({ routeExcludeAddress })} placeholder="192.168.0.0/16" value={tun.routeExcludeAddress} />
              </SettingRow>
            </SettingsGroup>
          </Section>
        )}
        <ApplyBar applying={form.applying} dirty={form.dirty} onApply={form.apply} onDiscard={form.discard} />
      </PageBody>
    </>
  );
}
