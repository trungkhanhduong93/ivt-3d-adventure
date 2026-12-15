import "./dao/index.js";
import "./man-hinh/index.js";
import "./tram/index.js";

if (new URLSearchParams(location.search).get("thu") === "1") {
  import("./thu.js");
}
