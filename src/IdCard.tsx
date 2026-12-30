import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

function drawCard(qr: HTMLCanvasElement, logo: HTMLImageElement, name: string) {
  const card = document.createElement("canvas");
  card.width = 960;
  card.height = 1200;
  const ctx = card.getContext("2d")!;
  const pink = ctx.createLinearGradient(0, 0, 960, 1200);
  pink.addColorStop(0, "#ffdce7");
  pink.addColorStop(0.55, "#ff94b5");
  pink.addColorStop(1, "#fb487e");
  ctx.fillStyle = pink;
  ctx.fillRect(0, 0, 960, 1200);
  ctx.fillStyle = "#ffffff36";
  for (const [x, y, radius] of [[940, 80, 310], [0, 1070, 340], [60, 1200, 230]]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  ctx.save();
  ctx.shadowColor = "#74113838";
  ctx.shadowBlur = 55;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(76, 76, 808, 1048, 60);
  ctx.fill();
  ctx.restore();

  ctx.font = "bold 60px Arial, sans-serif";
  const left = (card.width - ctx.measureText("SnehaChat").width - 100) / 2;
  ctx.drawImage(logo, left, 127, 82, 82);
  ctx.fillStyle = "#32182b";
  ctx.fillText("SnehaChat", left + 100, 189);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 110, 222, 740, 740);
  ctx.textAlign = "center";
  ctx.font = "bold 48px system-ui, sans-serif";
  ctx.fillText(name, 480, 999, 706);
  ctx.fillStyle = "#a82a58";
  ctx.font = "bold 27px Arial, sans-serif";
  ctx.fillText("Scan for my SnehaChat ID", 480, 1060);
  return card.toDataURL("image/png");
}

export function IdCard({ id, name }: { id: string; name: string }) {
  const code = useRef<HTMLCanvasElement>(null);
  const [png, setPng] = useState("");
  useEffect(() => {
    const qr = code.current;
    if (!qr) return;
    const logo = new Image();
    logo.onload = () => setPng(drawCard(qr, logo, name));
    logo.onerror = () => setPng(qr.toDataURL("image/png"));
    logo.src = "/sneha.svg";
    return () => { logo.onload = logo.onerror = null; };
  }, [id, name]);

  return (
    <div className="idCode">
      <QRCodeCanvas ref={code} value={id} size={740} marginSize={4}
        level="M" fgColor="#891940" style={{ display: "none" }} />
      {png && <img src={png} alt={name + "’s SnehaChat ID QR code"} />}
      <p className="uid">{id}</p>
      <p>Scan to copy this ID, then paste it into Add Friend in SnehaChat.</p>
      <a className="primary" href={png || undefined} download="SnehaChat-ID.png">
        <Download size={18} /> Download QR code
      </a>
    </div>
  );
}
