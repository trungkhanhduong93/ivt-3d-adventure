import "./dao/index.js";
import "./man-hinh/index.js";
import "./tram/index.js";
import "./quai/tren-dao.js";

if (new URLSearchParams(location.search).get("pixel") === "1") {
  import("./pixel.js");
  import("./song-dong.js");
  import("./trang-tri.js");
  import("./ban-do-nho.js");
}
if (new URLSearchParams(location.search).get("thu") === "1") {
  import("./thu.js");
}
