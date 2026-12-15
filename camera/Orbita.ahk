#Requires AutoHotkey v2.0.19+
#SingleInstance Force
#MaxThreadsPerHotkey 1
SendMode "Event"
SetMouseDelay -1
SetKeyDelay 0, 25
CoordMode "Mouse", "Screen"
A_IconTip := "Órbita | Camara automatica | F8: camara | Ctrl+F12: salir"
activeGame := 0
held := ""
suspended := false
pending := false
misses := 0
dot := Gui("+AlwaysOnTop -Caption +ToolWindow +E0x08080020 -DPIScale")
dot.BackColor := "010101"
dot.AddProgress("x0 y0 w9 h9 c031420 Background031420",100)
dot.AddProgress("x2 y2 w5 h5 c58EADC Background58EADC",100)
dot.AddProgress("x3 y3 w3 h3 cFFCE72 BackgroundFFCE72",100)
WinSetRegion "0-0 W9 H9 E", dot
WinSetTransparent 235, dot
OnExit(StopMode)
ResetWatch()
SetTimer MonitorGame, 40
if A_Args.Length && A_Args[1] = "check" {
    MonitorGame()
    ExitApp
}
TrayTip "F8 · ON/OFF    F7 · ⊕    Ctrl+F12 · ×", "Órbita | Nexo Estelar"

InGame() {
    global activeGame
    return activeGame && WinActive("ahk_id " activeGame)
}
Playing() {
    global suspended
    return InGame() && !suspended
}
Physical(key) {
    return GetKeyState(key, "P")
}
ButtonEvent(key, direction) {
    SendEvent "{Blind}{" key " " direction "}"
}
SetButton(button := "") {
    global held
    if held = button
        return
    if held != "" {
        ButtonEvent(held, "up")
        held := ""
    }
    if button != "" && Playing() {
        held := button
        ButtonEvent(held, "down")
    }
}
CancelAim() {
    global pending, misses
    SetTimer FinishAim, 0
    pending := false
    misses := 0
}
; Soltar primero. El juego puede devolver el puntero a su posicion anterior al soltar.
Recenter() {
    global pending, dot
    Critical
    if !Playing() || Physical("LAlt") || Physical("RButton")
        return
    CancelAim()
    dot.Hide()
    SetButton()
    ResetWatch()
    pending := true
    SetTimer FinishAim, -55
}
FinishAim() {
    global pending
    Critical
    if !pending
        return
    pending := false
    if !Playing() {
        StopMode()
        return
    }
    if Physical("LAlt") {
        PauseMouse()
        return
    }
    if Physical("RButton") {
        FreeLook()
        return
    }
    try {
        CenterCursor()
        SetButton("RButton")
        if !Playing()
            StopMode()
    } catch {
        StopMode()
    }
}
CenterCursor() {
    global activeGame, dot
    WinGetClientPos &x, &y, &w, &h, "ahk_id " activeGame
    if w < 100 || h < 100 || !Playing()
        throw Error("Ventana inactiva")
    cx := x + w//2
    cy := y + h//2
    MouseMove cx, cy, 0
    dot.Show("NA x" (cx-4) " y" (cy-4) " w9 h9")
}
StopMode(*) {
    global activeGame, suspended, dot
    Critical
    activeGame := 0
    suspended := false
    CancelAim()
    SetButton()
    dot.Hide()
}

; Solo comprobar la captura normal. Nunca corregir durante vista libre, Alt o arrastres.
ResetWatch() {
    global ready, lostTicks, goodTicks, settle
    ready := true
    lostTicks := goodTicks := 0
    settle := 8
}
CursorLost() {
    global activeGame
    info := Buffer(16 + A_PtrSize, 0)
    NumPut("UInt", info.Size, info)
    if !DllCall("GetCursorInfo", "Ptr", info)
        return false
    if !(NumGet(info, 4, "UInt") & 1)
        return false
    WinGetClientPos &x, &y, &w, &h, "ahk_id " activeGame
    MouseGetPos &mx, &my
    return Abs(mx-x-w//2) > 12 || Abs(my-y-h//2) > 12
}
WatchCursor() {
    global ready, lostTicks, goodTicks, settle
    if settle > 0 {
        settle -= 1
        return
    }
    if Physical("LButton") || Physical("RButton") || Physical("MButton") || Physical("Alt") {
        lostTicks := 0
        return
    }
    try lost := CursorLost()
    catch {
        StopMode()
        return
    }
    if !lost {
        lostTicks := 0
        if ++goodTicks >= 8
            ready := true
        return
    }
    goodTicks := 0
    ; Un solo intento por perdida. Rearmar tras recuperar una captura estable.
    if ready && ++lostTicks >= 4 && Playing() {
        Recenter()
        ready := false
    }
}

MonitorGame() {
    global activeGame, held, suspended, pending, misses
    Critical
    if !activeGame
        return
    if !InGame() {
        StopMode()
        return
    }
    ; Esperar dos muestras si se perdio un evento al soltar Alt o el boton derecho.
    if suspended {
        if Physical("LAlt") || Physical("LButton") || Physical("RButton")
            misses := 0
        else if ++misses >= 2
            ResumeMouse()
    } else if Physical("LAlt") {
        PauseMouse()
    } else if held = "LButton" && !pending && !Physical("RButton") {
        if ++misses >= 2
            Recenter()
    } else {
        misses := 0
        if held = "RButton" && !pending
            WatchCursor()
    }
}
ToggleMode() {
    global activeGame
    Critical
    if activeGame {
        StopMode()
        return
    }
    if Physical("LButton") || Physical("RButton") || Physical("Alt")
        return
    activeGame := WinActive("ahk_exe swtor.exe")
    Recenter()
}
PauseMouse() {
    global suspended, dot
    Critical
    suspended := true
    CancelAim()
    SetButton()
    dot.Hide()
}
ResumeMouse() {
    global suspended
    Critical
    if !suspended || !InGame() || Physical("LAlt") || Physical("LButton") || Physical("RButton")
        return
    suspended := false
    Recenter()
}
FreeLook() {
    global dot
    Critical
    if !Playing()
        return
    CancelAim()
    dot.Hide()
    SetButton("LButton")
}
^F12::ExitApp
#HotIf WinActive("ahk_exe swtor.exe")
F8::{
    ToggleMode()
    KeyWait "F8"
}
#HotIf InGame()
~*Esc::StopMode()
~*Enter::StopMode()
~*LAlt::PauseMouse()
~*LAlt Up::ResumeMouse()
#HotIf Playing()
F7::{
    Recenter()
    KeyWait "F7"
}
*RButton::FreeLook()
*RButton Up::Recenter()
*LButton::SendEvent "1"
*LButton Up::return
*MButton::SendEvent "+t"
*MButton Up::return
#HotIf
