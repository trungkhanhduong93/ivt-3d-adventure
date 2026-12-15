window.IVTX?.ready((ivtx) => {
  const T = ivtx.THREE;
  ivtx.addLand({ id: "thu", minX: 390, maxX: 410, minZ: -10, maxZ: 10, y: 0 });

  const ground = new T.Mesh(
    new T.BoxGeometry(20, 0.4, 20),
    new T.MeshStandardMaterial({ color: 0x8ec963, roughness: 0.9 })
  );
  ground.position.set(400, -0.2, 0);
  ground.receiveShadow = true;
  ivtx.scene.add(ground);

  const stand = new T.Group();
  const pillar = new T.Mesh(
    new T.CylinderGeometry(0.4, 0.5, 1.4, 12),
    new T.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 })
  );
  pillar.position.y = 0.7;
  const orb = new T.Mesh(
    new T.SphereGeometry(0.35, 12, 12),
    new T.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3 })
  );
  orb.position.y = 1.7;
  stand.add(pillar, orb);
  stand.position.set(400, 0, -2);

  ivtx.addStation({
    id: "thu-tram",
    land: "thu",
    label: "Trạm Thử Nghiệm",
    x: 400,
    z: -2,
    object3d: stand,
    radius: 3,
    onInteract() {
      ivtx.openQuestion(
        {
          id: "THU-01",
          tag: "CỔNG NỐI THỬ",
          title: "Kiểm tra cổng nối IVTX",
          prompt: "Chọn đáp án đúng để xác nhận hộp Ticket và callback onDone hoạt động.",
          options: [
            { text: "Đáp án đúng của cổng nối", correct: true },
            { text: "Đáp án nhiễu thứ nhất", correct: false },
            { text: "Đáp án nhiễu thứ hai", correct: false },
          ],
          hint: "Chọn phương án đầu tiên.",
          explanation: "openQuestion chạy độc lập, không ghi vào tiến độ cũ.",
        },
        (res) => {
          window.__thuLastDone = res;
          ivtx.setStationDone("thu-tram", res.correct);
          ivtx.toast(res.correct ? "Trạm thử hoàn thành!" : "Chưa xong trạm thử");
        }
      );
    },
  });

  ivtx.onLand((id) => {
    window.__thuLastLand = id;
    ivtx.toast(`Đã vào vùng: ${id}`);
  });
});
