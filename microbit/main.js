// microbit-sleep / micro:bit side
//
// 腹部にベルトで装着した micro:bit が、10秒おきに加速度値から
// 体位ラベル（上向き / 左向き / 右向き / 下向き）を推定し、
// Nordic UART Service 経由で PC に送信する。
//
// 装着前提:
//   - LED 面が天井を向く（仰臥位＝上向き のとき）
//   - micro:bit の上端（USB コネクタ側）を頭部方向に向ける
//
// 加速度センサ符号（MakeCode for micro:bit の規約）:
//   X: LED 面を見て右が +
//   Y: ロゴ側（上端）が -、コネクタ側（下端）が +
//   Z: LED 面方向が -、背面方向が +
//   重力下で静止しているとき、各軸は地面方向に +g(≈1024mg) を示す。
//   仰臥位（LED 面が天井）では背面が地面方向のため Z ≈ +1024。
//
// ラベル極性が実機と合わない場合は、判定の符号を入れ替えるか、
// 装着向きを見直してください。

const N_SECONDS = 10;
const THRESH_MG = 400;

let measuring = false;

bluetooth.startUartService();

bluetooth.onBluetoothConnected(function () {
    basic.showIcon(IconNames.Happy);
});

bluetooth.onBluetoothDisconnected(function () {
    basic.showString("B");
});

input.onButtonPressed(Button.A, function () {
    measuring = true;
    basic.clearScreen();
});

input.onButtonPressed(Button.B, function () {
    measuring = false;
    basic.showString("B");
});

function classifyPosture(): string {
    const x = input.acceleration(Dimension.X);
    const y = input.acceleration(Dimension.Y);
    const z = input.acceleration(Dimension.Z);
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const az = Math.abs(z);

    if (az >= ax && az >= ay && az >= THRESH_MG) {
        return z > 0 ? "上向き" : "下向き";
    }
    if (ax >= ay && ax >= THRESH_MG) {
        return x > 0 ? "右向き" : "左向き";
    }
    return "不明";
}

basic.showString("B");

basic.forever(function () {
    if (measuring) {
        const x = input.acceleration(Dimension.X);
        const y = input.acceleration(Dimension.Y);
        const z = input.acceleration(Dimension.Z);
        const label = classifyPosture();
        bluetooth.uartWriteString(label + "," + x + "," + y + "," + z + "\n");
    }
    basic.pause(N_SECONDS * 1000);
});
