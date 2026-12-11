package desktop

import (
	"bytes"
	"testing"

	"github.com/AstraFoundry/KumoApp/internal/application"
	"github.com/AstraFoundry/KumoApp/internal/domain/core"
)

// The menu-bar cloud is filled only while Mihomo runs; every other state
// (starting, stopping, failed, stopped) shows the outline.
func TestTrayIconByState(t *testing.T) {
	if got := trayIcon(core.StateRunning); !bytes.Equal(got, trayOn) {
		t.Errorf("running icon = %d bytes, want the filled cloud", len(got))
	}
	for _, state := range []core.RunState{core.StateStopped, core.StateStarting, core.StateStopping, core.StateFailed} {
		if got := trayIcon(state); !bytes.Equal(got, trayOff) {
			t.Errorf("%s icon = %d bytes, want the outlined cloud", state, len(got))
		}
	}
	if bytes.Equal(trayOn, trayOff) {
		t.Fatal("filled and outlined tray icons are the same image")
	}
}

// The tray dedupes updates by statusKey; a running-state flip must always
// change the key, or the icon would never be reapplied.
func TestStatusKeyChangesWithRunningState(t *testing.T) {
	stopped := application.Status{State: core.StateStopped, Mode: core.ModeRule}
	running := stopped
	running.State = core.StateRunning
	if statusKey(stopped) == statusKey(running) {
		t.Errorf("statusKey unchanged across stopped -> running (%q)", statusKey(running))
	}
	for _, state := range []core.RunState{core.StateStarting, core.StateStopping, core.StateFailed} {
		s := stopped
		s.State = state
		if statusKey(s) == statusKey(stopped) {
			t.Errorf("statusKey unchanged across stopped -> %s", state)
		}
	}
}
