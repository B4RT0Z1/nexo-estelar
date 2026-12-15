// SPDX-License-Identifier: GPL-3.0-only
// Órbita 0.2.0 beta. Independent Windows camera controller for Nexo Estelar.
using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Reflection;
[assembly: AssemblyTitle("Órbita")]
[assembly: AssemblyProduct("Nexo Estelar")]
[assembly: AssemblyVersion("0.2.0.0")]
namespace NexoEstelar {
    enum Mode { Off, Centering, Aim, Look, Menu }
    sealed class Camera {
        public Mode State {get; private set;}
        public bool Armed {get; private set;}
        long due, stable, drift;
        public Camera(){ Stop(); }
        public void Stop(){ State=Mode.Off; Armed=true; stable=drift=0; }
        public void Center(long time) { State=Mode.Centering; due=time+55; stable=drift=0; }
        public void Captured(long time){State=Mode.Aim; due=time+320;}
        public void Tick(long time,bool focused,bool alt,bool right,bool dragging,bool lost){
            if (!focused){Stop();return;}
            if(State==Mode.Off) return;
            if(alt || (State==Mode.Menu && (dragging||right))){State=Mode.Menu;return;}
            if(right){State=Mode.Look;return;}
            if(State==Mode.Look || State==Mode.Menu){Center(time);return;}
            if(State==Mode.Centering){
                if(time>=due) Captured(time);
                return;
            }
            if(time<due || dragging){drift=stable=0;return;}
            if(!lost){
                drift=0;
                if(stable==0)stable=time;
                if(time-stable>=320) Armed=true;
                return;
            }
            stable=0;
            if(drift==0) drift=time;
            if(Armed && time-drift>=160){Center(time);Armed=false;}
        }
        public static bool Test(){
            Camera a=new Camera();
            a.Center(0); a.Tick(54,true,false,false,false,false);
            if (a.State!=Mode.Centering) return false;
            a.Tick(55,true,false,false,false,false);
            if(a.State!=Mode.Aim)return false;
            a.Tick(80,true,false,true,false,false);
            if(a.State!=Mode.Look)return false;
            a.Tick(81,true,false,true,false,true);
            a.Tick(85,true,false,true,false,true);
            if(a.State!=Mode.Look)return false;
            a.Tick(90,true,false,false,false,false);
            if(a.State!=Mode.Centering)return false;
            a.Captured(90);
            if(a.State!=Mode.Aim)return false;
            a.Tick(150,true,false,false,false,false);
            a.Tick(500,true,false,false,false,true);
            a.Tick(661,true,false,false,false,true);
            if(a.State!=Mode.Centering || a.Armed)return false;
            a.Tick(730,true,false,false,false,false);
            a.Tick(1200,true,false,false,false,true);
            a.Tick(1550,true,false,false,false,true);
            if(a.State!=Mode.Aim || a.Armed)return false;
            a.Tick(1570,true,false,false,false,false);
            a.Tick(1920,true,false,false,false,false);
            if(!a.Armed)return false;
            a.Tick(2000,true,true,false,false,false);
            a.Tick(2040,true,false,false,true,false);
            if(a.State!=Mode.Menu)return false;
            a.Tick(2100,true,false,false,false,false);
            if(a.State!=Mode.Centering)return false;
            a.Tick(2150,false,false,false,false,false);
            return a.State==Mode.Off;
        }
    }
    sealed class Dot : Form {
        public Dot(){
            FormBorderStyle=FormBorderStyle.None;
            AutoScaleMode=AutoScaleMode.None;
            ShowInTaskbar=false; TopMost=true; StartPosition=FormStartPosition.Manual;
            ClientSize=new Size(11,11); Opacity=0.95;
            using(GraphicsPath path=new GraphicsPath()){path.AddEllipse(0,0,11,11);Region=new Region(path);}
        }
        protected override CreateParams CreateParams {
            get{ CreateParams p=base.CreateParams;p.ExStyle|=0x080800A0;return p; }
        }
        protected override bool ShowWithoutActivation {get{return true;}}
        // A sight must not assign the system arrow when the game retakes capture.
        protected override void WndProc(ref Message m){
            if(m.Msg==0x20){m.Result=(IntPtr)1;return;}
            if(m.Msg==0x84){m.Result=(IntPtr)(-1);return;}
            base.WndProc(ref m);
        }
        protected override void OnPaint(PaintEventArgs e){
            e.Graphics.Clear(Color.FromArgb(3,20,32));
            using(Brush cyan=new SolidBrush(Color.FromArgb(88,234,220)))
            using(Brush gold=new SolidBrush(Color.FromArgb(255,206,114))){
                e.Graphics.FillEllipse(cyan,2,2,7,7);e.Graphics.FillEllipse(gold,4,4,3,3);
            }
        }
    }
    sealed class Engine : ApplicationContext {
        [StructLayout(LayoutKind.Sequential)] struct Rect {public int L,T,R,B;}
        [StructLayout(LayoutKind.Sequential)] struct CursorInfo {public int Size,Flags; public IntPtr handle; public Point Pos;}
        [StructLayout(LayoutKind.Sequential)] struct MouseInfo {public Point Pos;public uint Data,Flags,Time;public UIntPtr Extra;}
        delegate IntPtr Callback(int code,IntPtr msg,IntPtr data);
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd,out int pid);
        [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd,out Rect r);
        [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr hwnd, ref Point p);
        [DllImport("user32.dll")] static extern bool GetCursorInfo(ref CursorInfo info);
        [DllImport("user32.dll")] static extern int GetSystemMetrics(int index);
        static int Absolute(int offset,int length){
            return Math.Max(0,Math.Min(65535,(int)((offset*65536L+32768)/length)));
        }
        static Input CenterMove(Point p){
            int w=GetSystemMetrics(78),h=GetSystemMetrics(79);
            if(w<=0 || h<=0)throw new InvalidOperationException();
            int x=Absolute(p.X-GetSystemMetrics(76),w),y=Absolute(p.Y-GetSystemMetrics(77),h);
            Input move=Input.Flags(0xC001);move.Mouse.X=x;move.Mouse.Y=y;return move;
        }
        static void MoveTo(Point p){
            MouseInput v=CenterMove(p).Mouse;mouse_event(v.Flags,v.X,v.Y,0,UIntPtr.Zero);
        }
        [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
        [DllImport("user32.dll")] static extern void mouse_event(uint flags,int x,int y,uint data,UIntPtr extra);
        [DllImport("user32.dll")] static extern void keybd_event(byte key,byte scan,uint flags,UIntPtr extra);
        [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr dpi);
        [DllImport("user32.dll")] static extern IntPtr SetWindowsHookEx(int kind,Callback callback,IntPtr module,uint threadId);
        [DllImport("user32.dll")] static extern bool UnhookWindowsHookEx(IntPtr hook);
        [DllImport("user32.dll")] static extern IntPtr CallNextHookEx(IntPtr hook,int code,IntPtr msg,IntPtr data);
        [DllImport("kernel32.dll", CharSet=CharSet.Unicode)] static extern IntPtr GetModuleHandle(string module);
        readonly Camera camera=new Camera();
        readonly Dot dot=new Dot();
        readonly Stopwatch clock=Stopwatch.StartNew();
        readonly Timer timer=new Timer();
        readonly NotifyIcon tray=new NotifyIcon();
        readonly Callback listener;
        IntPtr hook,game;
        Mode applied;
        bool f8,f7,right,left,middle;
        Point lastCenter;
        bool verifyCapture;
        long capturedAt;
        [StructLayout(LayoutKind.Sequential)]
        struct MouseInput {
            public int X,Y;
            public uint Data,Flags,Time;
            public UIntPtr Extra;
        }
        [StructLayout(LayoutKind.Sequential)]
        struct Input {
            public uint Type;
            public MouseInput Mouse;
            public static Input Flags(uint flag) {
                Input i=new Input();
                i.Mouse.Flags=flag;
                return i;
            }
        }
        [DllImport("user32.dll")] static extern uint SendInput(uint count,Input[] events,int size);
        static readonly Input[] StartLook={Input.Flags(0x10),Input.Flags(2)};
        // Process the switch as soon as Windows has dispatched the physical button.
        // The hook itself never waits for the game or sends another mouse event.
        void SwitchView(bool held){
            right=held;
            if(dot.IsHandleCreated)dot.BeginInvoke(new MethodInvoker(RefreshCamera));
        }
        void RefreshCamera(){
            try{Step();}catch{Off();}
        }
        static bool Down(int k){return GetAsyncKeyState(k)<0;}
        static bool InSwtor(IntPtr window){
            if(window==IntPtr.Zero)return false;
            int id;GetWindowThreadProcessId(window,out id);
            try{ using(Process p=Process.GetProcessById(id))return String.Equals(p.ProcessName,"swtor",StringComparison.OrdinalIgnoreCase); }
            catch{return false;}
        }
        static void ClickKey(byte k,bool shift){
            bool add=shift&&!Down(16);
            if(add) keybd_event(16,0,0,UIntPtr.Zero);
            keybd_event(k,0,0,UIntPtr.Zero);keybd_event(k,0,2,UIntPtr.Zero);
            if(add) keybd_event(16,0,2,UIntPtr.Zero);
        }
        IntPtr ButtonInput(int code,IntPtr message,IntPtr data){
            int m=message.ToInt32();
            if(code>=0 && game!=IntPtr.Zero && GetForegroundWindow()==game && m>=0x201 && m<=0x208){
                MouseInfo info=(MouseInfo)Marshal.PtrToStructure(data,typeof(MouseInfo));
                if((info.Flags&1)==0){
                    bool free=Down(0xA4)||camera.State==Mode.Menu;
                    // Only consume the up event if this controller consumed its down.
                    if(m==0x202 && left){left=false;return (IntPtr)1;}
                    if(m==0x205 && right){SwitchView(false);return (IntPtr)1;}
                    if(m==0x208 && middle){middle=false;return (IntPtr)1;}
                    if(!free){
                        if(m==0x201){left=true; ClickKey(0x31,false);return (IntPtr)1;}
                        if(m==0x204){SwitchView(true);return (IntPtr)1;}
                        if(m==0x207){middle=true;ClickKey(0x54,true);return (IntPtr)1;}
                    }
                }
            }
            return CallNextHookEx(hook,code,message,data);
        }
        static void Button(uint code){mouse_event(code,0,0,0,UIntPtr.Zero);}
        void Release(){
            dot.Hide();
            if(applied==Mode.Aim) Button(0x10);
            if(applied==Mode.Look) Button(4);
            applied=Mode.Off;
        }
        void Off(){
            game=IntPtr.Zero;
            camera.Stop();Release();
            if(hook!=IntPtr.Zero){UnhookWindowsHookEx(hook);hook=IntPtr.Zero;}
            right=left=middle=false;
        }
        void Step(){
            if(Down(17)&&Down(123)){ExitThread();return;}
            bool next8=Down(119),next7=Down(118);
            bool toggle=next8&&!f8, center=next7&&!f7;
            f8=next8;f7=next7;
            IntPtr active=GetForegroundWindow();
            if(game==IntPtr.Zero){
                if(!toggle || Down(1)||Down(2)||Down(4)||Down(18)||!InSwtor(active))return;
                hook=SetWindowsHookEx(14,listener,GetModuleHandle(null),0);
                if(hook==IntPtr.Zero){tray.ShowBalloonTip(3000,"Órbita","No se pudo activar la cámara",ToolTipIcon.Warning);return;}
                game=active;camera.Center(clock.ElapsedMilliseconds);
            } else if(toggle||active!=game||Down(27)||Down(13)){Off();return;}
            Rect r;
            if(!GetClientRect(game,out r)||r.R<100||r.B<100){Off();return;}
            Point p=new Point(r.R/2,r.B/2);
            if(!ClientToScreen(game,ref p)){Off();return;}
            CursorInfo ci=new CursorInfo();ci.Size=Marshal.SizeOf(typeof(CursorInfo));
            bool visible=GetCursorInfo(ref ci)&&(ci.Flags&1)!=0;
            bool lost=visible &&
                (Math.Abs(ci.Pos.X-p.X)>12||Math.Abs(ci.Pos.Y-p.Y)>12);
            long now=clock.ElapsedMilliseconds;
            if(center || (applied==Mode.Aim && p!=lastCenter)) camera.Center(now);
            bool drag=left||middle||(camera.State==Mode.Menu&&(Down(1)||Down(2)));
            camera.Tick(now,true,Down(0xA4),right,drag,lost);
            if(applied==camera.State){
                if((applied==Mode.Aim||applied==Mode.Look) && verifyCapture && now-capturedAt>=55){
                    verifyCapture=false;
                    if(visible && !drag && GetForegroundWindow()==game && !Down(0xA4)){
                        // An actual mouse drag makes SWTOR hide its cursor even when
                        // the pointer was stationary at the instant free look ended.
                        Point origin=applied==Mode.Aim?p:ci.Pos;
                        if(!lost || applied==Mode.Aim){
                            MoveTo(new Point(origin.X+1,origin.Y));
                            MoveTo(origin);
                        }
                    }
                }
                return;
            }
            if(game!=GetForegroundWindow()){Off();return;}
            if(camera.State==Mode.Look && applied==Mode.Aim){
                // Send right-up and left-down in order with no movement in between.
                dot.Hide();
                if(GetForegroundWindow()!=game || SendInput(2,StartLook,Marshal.SizeOf(typeof(Input)))!=2){
                    Off();return;
                }
                applied=Mode.Look;capturedAt=now;verifyCapture=true;
                return;
            }
            if(applied==Mode.Look && camera.State==Mode.Centering){
                // Return from free look without leaving the pointer unheld between frames.
                Input[] restore={Input.Flags(4),CenterMove(p),Input.Flags(8)};
                if(SendInput(3,restore,Marshal.SizeOf(typeof(Input)))!=3){Off();return;}
                camera.Captured(now);applied=Mode.Aim;
                capturedAt=now;verifyCapture=true;
                lastCenter=p;dot.Location=new Point(p.X-5,p.Y-5);dot.Show();
                return;
            }
            Release();
            if(camera.State==Mode.Look)Button(2);
            if(camera.State==Mode.Aim){
                MoveTo(p);
                if(game!=GetForegroundWindow()){Off();return;}
                Button(8);
                applied=Mode.Aim;
                capturedAt=now;verifyCapture=true;
                lastCenter=p;dot.Location=new Point(p.X-5,p.Y-5);dot.Show();
            }
            applied=camera.State;
        }
        Engine(){
            listener=ButtonInput;
            tray.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            tray.Text="Nexo Estelar · Órbita · F8 · Ctrl+F12";
            tray.ContextMenuStrip=new ContextMenuStrip();
            tray.ContextMenuStrip.Items.Add("Pausar",null,delegate{ Off(); });
            tray.ContextMenuStrip.Items.Add("Salir / Sair",null,delegate{ ExitThread(); });
            tray.Visible=true;
            IntPtr dotHandle=dot.Handle;
            timer.Interval=15;timer.Tick+=delegate {RefreshCamera();};timer.Start();
            tray.ShowBalloonTip(3000,"Órbita · Nexo Estelar","F8 · Activar / Ativar    Ctrl+F12 · Salir / Sair",ToolTipIcon.Info);
        }
        protected override void ExitThreadCore(){ timer.Stop();Off();tray.Visible=false;base.ExitThreadCore(); }
        protected override void Dispose(bool disposing){
            if(disposing){timer.Dispose();Off();dot.Dispose();tray.Dispose();}
            base.Dispose(disposing);
        }
        [STAThread] static int Main(string[] args){
            if(args.Length==1&&args[0]=="--test") return Camera.Test() && Absolute(960,1920)==32785 && Absolute(0,1920)==17 && Marshal.SizeOf(typeof(Input))==40 && StartLook[0].Mouse.Flags==16 && StartLook[1].Mouse.Flags==2 ?0:1;
            bool single;
            using(var mutex=new System.Threading.Mutex(true,@"Local\NexoEstelar.Orbita",out single)){
                if(!single)return 0;
                try{SetProcessDpiAwarenessContext((IntPtr)(-4));}catch(EntryPointNotFoundException){}
                Application.EnableVisualStyles();
                if(args.Length==1 && args[0]=="--check"){
                    using(var view=new Dot()){return view.Handle==IntPtr.Zero?2:0;}
                }
                using(var app=new Engine())Application.Run(app);
            }
            return 0;
        }
    }
}
