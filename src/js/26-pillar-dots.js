/* Pillar icons as live halftone dots (after Osmo's "Glowing Interactive
   Dots Grid"). The flattened PNG (p1/p3/p4-base) is swapped for a canvas
   that draws the same dots from a compact grid (10-unit pitch in the
   564 x 504 artwork; 3 chars per dot: column, row, radius step). Dots lean
   away from the pointer or finger and warm up in colour, ripple on scroll
   and pulse on a tap, then spring back. Static drawing only when the user
   prefers reduced motion. */
(function () {
  var DATA = {"p1":{"c":"#e0a17a","h":"#fbe7d8","s":"9@5:@5;@5<@5=@5>@5?@5@@5A@5B@5C@5D@5E@5F@5G@5H@5I@5J@5K@5L@5M@5N@5O@5P@5Q@5R@5S@5T@5U@5V@5W@58@3X@38A59A5:A5;A5<A5=A5>A5?A5@A5AA5BA5CA5DA5EA5FA5GA5HA5IA5JA5KA5LA5MA5NA5OA5PA5QA5RA5SA5TA5UA5VA5WA5XA57A3YA37B58B59B5<B5?B5BB5CB5DB5EB5FB5GB5HB5IB5JB5KB5LB5MB5NB5OB5PB5QB5RB5SB5TB5UB5VB5WB5XB5YB57C58C59C5<C5?C5BC5CC5DC5EC5FC5GC5HC5IC5JC5KC5LC5MC5NC5OC5PC5QC5RC5SC5TC5UC5VC5WC5XC5YC57D58D59D5:D5;D5<D5=D5>D5?D5@D5AD5BD5CD5DD5ED5FD5GD5HD5ID5JD5KD5LD5MD5ND5OD5PD5QD5RD5SD5TD5UD5VD5WD5XD5YD57E58E59E5:E5;E5<E5=E5>E5?E5@E5AE5BE5CE5DE5EE5FE5GE5HE5IE5JE5KE5LE5ME5NE5OE5PE5QE5RE5SE5TE5UE5VE5WE5XE5YE5:G2BG2PG27G28G29G2;G2<G2=G2>G2?G2@G2AG2CG2DG2EG2FG2GG2HG2IG2JG2KG2LG2MG2NG2OG2QG2RG2SG2TG19H2BH2FH27H28H2:H2;H2<H2=H2>H2?H2@H2AH2CH2DH2EH2GH2HH2IH2JH2KH2LH2MH2NH2OH2PH2QH2RH1VI5WI5XI5YI5UI4ZI4DI2HI2NI27I28I29I2:I2;I2<I2=I2>I2?I2@I2AI2BI2CI2EI2FI2GI2II2JI2KI2LI2MI2OI2PI2TI1[I1;J5<J5=J5>J5?J5@J5AJ5BJ5CJ5DJ5EJ5FJ5GJ5HJ5IJ5JJ5KJ5LJ5MJ5NJ5OJ5SJ5TJ5UJ5VJ5WJ5XJ5YJ5ZJ5[J5\\J58J27J29J2:J2PJ0RJ0]J0;K5<K5=K5>K5?K5@K5AK5BK5CK5DK5EK5FK5GK5HK5IK5JK5KK5LK5MK5NK5RK5SK5TK5UK5VK5WK5XK5YK5ZK5[K5\\K5]K57K28K29K2:K2OK0QK0^K0QL5RL5SL5TL5UL5VL5WL5XL5YL5ZL5[L5\\L5]L5^L5>L2DL27L28L29L2:L2;L2<L2=L2?L2@L2AL2BL2CL2EL2FL2GL2HL2IL2JL2KL2LL2ML2NL1PL0_L0PM5QM5RM5SM5TM5UM5VM5WM5XM5YM5ZM5[M5\\M5]M5^M5_M57M2KM28M29M2:M2;M2<M2=M2>M2?M2@M2AM2BM2CM2DM2EM2FM2GM2HM2IM2JM2LM2MM2;N5<N5=N5>N5?N5@N5AN5BN5CN5DN5EN5FN5GN5HN5IN5JN5KN5LN5PN5QN5RN5SN5TN5UN5VN5WN5XN5YN5ZN5^N5_N59N27N28N2:N2[N2]N2MN1ON1`N1;O5<O5=O5>O5?O5@O5AO5BO5CO5DO5EO5FO5GO5HO5IO5JO5KO5LO5OO5PO5QO5RO5SO5TO5UO5VO5WO5XO5YO5^O5_O5`O57O28O29O2:O2ZO2]O2OP5PP5QP5RP5SP5TP5UP5VP5WP5XP5]P5^P5_P5`P59P2:P2@P2IP27P28P2;P2<P2=P2>P2?P2AP2BP2CP2DP2EP2FP2GP2HP2JP2KP2LP2YP2\\P2OQ5PQ5QQ5UQ5VQ5WQ5\\Q5]Q5^Q5_Q5`Q5CQ2DQ3LQ27Q28Q29Q2:Q2;Q2<Q2=Q2>Q2?Q2@Q2AQ2BQ2EQ2FQ2GQ2HQ2IQ2JQ2KQ2RQ2TQ2XQ2[Q2;R5<R5=R5>R5?R5@R5AR5BR5CR5DR5ER5FR5GR5HR5OR5PR5QR5VR5[R5\\R5]R5^R5_R5`R5:R27R28R29R2IR2JR2KR2LR2RR2UR2WR2ZR2;S5<S5=S5>S5?S5@S5AS5BS5CS5DS5ES5FS5GS5HS5OS5PS5QS5RS5ZS5[S5\\S5]S5^S5_S5`S57S28S29S2:S2IS2JS2KS2LS2SS2YS2VS0PT5QT5RT5ST5YT5ZT5[T5\\T5]T5^T5_T5`T4OT48T29T27T2:T2;T2<T2=T2>T2?T2@T2AT2BT2CT2DT2ET2FT2GT2HT2IT2JT2KT2LT2TT2XT2PU5QU5RU5SU5TU5XU5YU5ZU5[U5\\U5]U5^U5_U57U28U2:U2;U2?U2@U2BU2HU29U2<U2=U2>U2AU2CU2DU2EU2FU2GU2IU2JU2KU2LU2UU2WU2MU1OU1`U1PV5QV5RV5SV5TV5UV5VV5WV5XV5YV5ZV5[V5\\V5]V5^V5_V5FV2HV28V29V2:V2;V2<V2=V2>V2?V2@V2AV2BV2CV2DV2EV2GV2IV2JV2KV2LV2MV27V0QW5RW5SW5TW5UW5VW5WW5XW5YW5ZW5[W5\\W5]W5^W5=W39W2:W2;W2<W2>W2?W2@W2AW2BW2CW2DW2EW2FW2GW2HW2IW2JW2KW2LW2MW28W1NW1PW0_W0RX5SX5TX5UX5VX5WX5XX5YX5ZX5[X5\\X5]X5QX0^X0SY5TY5UY5VY5WY5XY5YY5ZY5[Y5\\Y5RY0]Y0VZ5WZ5XZ5YZ5UZ4ZZ4TZ1[Z1"},"p3":{"c":"#a5442a","h":"#f4481e","s":";<5<<5=<5><5?<5@<5A<5B<5C<5D<5E<5F<5G<5H<5I<5J<5K<5L<5M<5N<5O<5P<5:<1Q<19=5:=5;=5<=5==5>=5?=5@=5A=5B=5C=5D=5E=5F=5G=5H=5I=5J=5K=5L=5M=5N=5O=5P=5Q=5R=58>59>5:>5;>5<>5=>5>>5?>5@>5A>5B>5C>5D>5E>5F>5G>5H>5I>5J>5K>5L>5M>5N>5O>5P>5Q>5R>5S>58?59?5:?5;?5<?5=?5>?5??5@?5A?5B?5C?5D?5E?5F?5G?5H?5I?5J?5K?5L?5M?5N?5O?5P?5Q?5R?5S?57?2T?07@58@59@5:@5;@5<@5=@5>@5?@5@@5A@5B@5C@5D@5E@5F@5G@5H@5I@5J@5K@5L@5M@5N@5O@5P@5Q@5R@5S@5T@47A58A59A5:A5;A5<A5=A5>A5?A5@A5AA5BA5CA5DA5EA5FA5GA5HA5IA5JA5KA5LA5MA5NA5OA5PA5QA5RA5SA5TA57B58B59B5:B5;B5<B5=B5>B5?B5@B5AB5BB5CB5DB5EB5FB5GB5HB5IB5JB5KB5LB5MB5NB5OB5PB5QB5RB5SB5TB57C58C59C5:C5;C5<C5=C5>C5?C5@C5AC5BC5CC5DC5EC5FC5GC5HC5IC5JC5KC5LC5MC5NC5OC5PC5QC5RC5SC5TC57D58D59D5:D5;D5<D5=D5@D5AD5BD5CD5DD5GD5HD5ID5JD5KD5ND5OD5PD5QD5RD5SD5TD5?D1ED1FD1>D07E58E59E5:E5;E5<E5AE5BE5CE5HE5IE5JE5OE5PE5QE5RE5SE5TE5NE4GE3=E2@E2DE2KE2>E1?E1LE1EE0FE07F58F59F5:F5;F5<F5=F5@F5AF5BF5CF5DF5GF5HF5IF5JF5KF5NF5OF5PF5QF5RF5SF5TF5MF1>F0?F0EF0FF0LF07G58G59G5:G5;G5<G5=G5>G5?G5@G5AG5BG5CG5DG5EG5FG5GG5HG5IG5JG5KG5LG5MG5NG5OG5PG5QG5RG5SG5TG5XG3YG3ZG3[G3VG2WG2\\G2]G2^G17H58H59H5:H5;H5<H5=H5>H5?H5@H5AH5BH5CH5DH5EH5FH5GH5HH5IH5JH5KH5LH5MH5NH5OH5PH5QH5RH5SH5TH5^H4XH3ZH3[H3\\H3VH2WH2YH2]H2_H27I58I59I5:I5;I5<I5=I5>I5?I5@I5AI5BI5CI5DI5EI5FI5GI5HI5II5JI5KI5LI5MI5NI5OI5PI5QI5RI5SI5TI5WI3XI3YI3[I3]I3^I3VI2ZI2\\I2_I2`I27J58J59J5:J5;J5<J5=J5>J5?J5@J5AJ5BJ5CJ5DJ5EJ5FJ5GJ5HJ5IJ5JJ5KJ5LJ5MJ5NJ5OJ5PJ5QJ5RJ5SJ5TJ4WJ3XJ3YJ3[J3\\J3]J3^J3_J3VJ2ZJ2`J2aJ18K59K5:K5;K5<K5=K5>K5?K5@K5AK5BK5CK5DK5EK5FK5GK5HK5IK5JK5KK5LK5MK5NK5OK5PK5QK5RK5SK5XK4VK3YK3[K3\\K3]K3_K3WK2ZK2^K2`K2aK27K1UK19L5:L5;L5<L5=L5>L5?L5@L5AL5BL5CL5DL5EL5FL5GL5HL5IL5JL5KL5LL5ML5NL5OL5PL5QL5RL58L4SL3YL3[L3]L3_L3`L3aL3VL2WL2XL2ZL2\\L2^L2TL09M5:M5;M5<M5=M5>M5?M5@M5AM5BM5CM5DM5EM5FM5GM5HM5IM5JM5KM5LM5MM5NM5OM5PM5QM5RM4[M4\\M4UM3VM3WM3XM3ZM3]M3^M3`M3YM2_M2aM2SM1;N5<N5=N5>N5?N5@N5AN5BN5CN5DN5EN5FN5GN5HN5IN5JN5KN5LN5MN5NN5ON5PN4WN4YN4UN3VN3XN3ZN3[N3]N3_N3`N3aN3TN2\\N2^N2QN1:N0RN0SN0<O5=O5>O5?O5@O5AO5BO5\\O4SO3UO3VO3WO3XO3YO3[O3^O3_O3`O3aO3TO2ZO2]O2PO1OO0RO0<P5=P5>P5?P5@P5AP4XP4IP3QP3RP3SP3TP3UP3WP3ZP3[P3\\P3_P3HP2JP2KP2LP2OP2PP2VP2YP2]P2^P2`P2aP2MP1NP1<Q5=Q5>Q5?Q5@Q4HQ3IQ3JQ3LQ3MQ3NQ3OQ3PQ3QQ3SQ3TQ3VQ3YQ3ZQ3[Q3]Q3_Q3`Q3aQ3KQ2RQ2UQ2WQ2XQ2\\Q2^Q2;Q1<R5=R5>R5XR4_R4?R3HR3IR3JR3KR3MR3NR3PR3QR3RR3SR3UR3VR3WR3ZR3[R3]R3^R3`R3;R2LR2OR2TR2YR2\\R2aR2<S5=S5;S4>S3KS3LS3MS3OS3RS3SS3TS3US3VS3WS3XS3YS3ZS3\\S3]S3^S3_S3`S3IS2JS2NS2PS2QS2[S2HS0aS0<T5;T4ZT4=T3IT3JT3LT3MT3NT3OT3PT3RT3ST3UT3WT3YT3\\T3]T3^T3_T3KT2QT2TT2VT2XT2[T2`T1;U5SU4TU4LU3MU3NU3PU3QU3RU3VU3WU3XU3YU3ZU3\\U3]U3^U3<U2JU2KU2OU2UU2[U2_U2NV3OV3PV3TV3UV3WV3XV3ZV3[V3\\V3LV2MV2QV2RV2SV2VV2YV2]V1;V0KV0^V0YW3ZW3XW2[W2\\W2WW0[X4YX3ZX3\\X2[Y3\\Y2ZY1]Z3\\Z2][2"},"p4":{"c":"#e04e1c","h":"#fd8a5c","s":"C?5D?5E?5F?5B?4G?3S?3T?3A?2R?2U?2Q?1V?1P?0?@5@@5A@5B@5C@5D@5E@5F@5G@5H@5I@5V@4P@3T@3U@3N@2O@2Q@2R@2S@2W@2X@2>@1J@1Y@1>A5?A5@A5AA5BA5CA5DA5EA5FA5GA5HA5IA5JA5=A3KA3MA3NA3QA3RA3TA3VA3WA3XA3YA3OA2PA2SA2UA2ZA2LA0<B5=B5>B5?B5@B5AB5GB5HB5IB5JB5KB5LB5NB4BB3MB3PB3XB3ZB3[B3FB2OB2VB2WB2YB2QB1CB0;C5<C5=C5>C5?C5IC5JC5KC5LC5MC5NC3YC3ZC3\\C3[C2XC1HC0OC0;D5<D5=D5KD5LD5MD5JD4>D3ND3ZD3[D3\\D3:D2]D2:E5;E5<E5KE5LE5ME5NE5=E3[E3\\E3]E3^E1:F5;F5<F5LF5MF5NF59F3OF3\\F3]F2^F2[F19G5:G5;G5MG5NG5OG5LG3\\G3]G3<G2^G29H5:H5;H5MH5NH5OH5\\H3]H3^H3_H19I5:I5;I5MI5NI5OI5]I3^I38I2_I2PI1\\I09J5:J5;J5MJ5NJ5OJ5]J3^J3PJ28J1_J1\\J09K5:K5;K5MK5NK5OK5]K2^K28K1PK1_K1\\K09L5:L5;L5OL5]L4NL3^L38L1_L1PL0\\L09M5:M5;M5OM5LM3]M3\\M2^M2KM1_M19N5:N5;N5KN4<N3LN3\\N3^N3JN2MN2ON2]N2:O5;O5<O59O3KO3MO3\\O3]O3LO2[O2^O2:P5;P5<P5=P5LP3[P3]P3KP2MP2NP2OP2\\P2ZP0^P0;Q5<Q5=Q5JQ5KQ5>Q4:Q3MQ3OQ3[Q3\\Q3LQ2NQ2PQ2ZQ2]Q2<R5=R5>R5?R5IR5JR5KR5LR5;R4OR4MR3NR3ZR3[R3\\R3YR2HR1XR1<S5=S5>S5?S5@S5AS5GS5HS5IS5JS5KS5LS5BS3FS3MS3WS3XS3[S3ES2NS2OS2QS2VS2ZS2CS1DS1US1YS1>T5?T5@T5AT5BT5CT5DT5ET5FT5GT5HT5IT5JT5=T4NT4KT3RT3ST3TT3UT3VT3WT3YT3MT2OT2QT2XT2ZT1LT0PT0?U5@U5AU5BU5CU5DU5EU5FU5GU5HU5IU5PU4SU3TU3VU3OU2QU2RU2UU2WU2XU2JU1YU1NU0BV5CV5DV5EV5FV4AV3RV3UV3GV2QV2SV2TV2VV1"}};
  var W = 564, H = 504;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hex(c) {
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function parse(s) {
    var out = [];
    for (var i = 0; i < s.length; i += 3) {
      out.push({
        x: 5 + 10 * (s.charCodeAt(i) - 48),
        y: 9 + 10 * (s.charCodeAt(i + 1) - 48),
        r: (+s[i + 2] + 4) / 2,
        dx: 0, dy: 0, vx: 0, vy: 0, t: 0
      });
    }
    return out;
  }

  /* Shared pointer state (page coordinates) and scroll velocity. */
  var SAFARI = document.documentElement.classList.contains("is-safari");
  var ptr = { x: -1e4, y: -1e4, on: false }, lastY = window.scrollY, scrollV = 0;
  var icons = [], raf = 0;

  function make(box, key) {
    var d = DATA[key], img = box.querySelector("img");
    var cv = document.createElement("canvas");
    cv.className = "pillars_dots";
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    box.appendChild(cv);
    if (img) img.style.visibility = "hidden";
    var ic = { box: box, cv: cv, ctx: cv.getContext("2d"), dots: parse(d.s), c: hex(d.c), h: hex(d.h), s: 1, img: img, live: false, awake: true };
    size(ic);
    return ic;
  }
  function size(ic) {
    var r = ic.box.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, SAFARI ? 1.5 : 2);
    if (!r.width) return;
    ic.s = r.width / W;
    ic.cv.width = Math.round(r.width * dpr);
    ic.cv.height = Math.round(r.height * dpr);
    ic.ctx.setTransform(dpr * ic.s, 0, 0, dpr * ic.s, 0, 0);
    draw(ic);
  }
  function draw(ic) {
    var ctx = ic.ctx, c = ic.c, h = ic.h, last = "";
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < ic.dots.length; i++) {
      var p = ic.dots[i], t = p.t;
      var col = t < 0.02 ? "rgb(" + c + ")" : "rgb(" + Math.round(c[0] + (h[0] - c[0]) * t) + "," + Math.round(c[1] + (h[1] - c[1]) * t) + "," + Math.round(c[2] + (h[2] - c[2]) * t) + ")";
      if (col !== last) { ctx.fillStyle = col; last = col; }
      ctx.beginPath();
      ctx.arc(p.x + p.dx, p.y + p.dy, p.r * (1 + 0.1 * t), 0, 6.2832);
      ctx.fill();
    }
  }

  /* One step of the spring simulation for an icon; returns true while moving. */
  var R = 80, PUSH = 3, K = 0.075, DAMP = 0.8;
  function step(ic) {
    var r = ic.box.getBoundingClientRect();
    if (!r.width) return false;
    var px = (ptr.x - (r.left + window.scrollX)) / ic.s, py = (ptr.y - (r.top + window.scrollY)) / ic.s;
    var near = ptr.on && px > -R && px < W + R && py > -R && py < H + R;
    var sv = Math.max(-1, Math.min(1, scrollV / 40)), moving = false;
    for (var i = 0; i < ic.dots.length; i++) {
      var p = ic.dots[i], tx = 0, ty = 0, tt = 0;
      if (near) {
        var ddx = p.x - px, ddy = p.y - py, dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < R) {
          var f = 1 - dist / R; f = f * f * (3 - 2 * f);
          tx = (ddx / (dist || 1)) * PUSH * f;
          ty = (ddy / (dist || 1)) * PUSH * f;
          tt = f * 0.45;
        }
      }
      /* Scroll ripple: a soft vertical lag that varies by column. */
      ty += sv * 2 * (0.6 + 0.4 * Math.sin(p.x * 0.035 + p.y * 0.01));
      p.vx = (p.vx + (tx - p.dx) * K) * DAMP;
      p.vy = (p.vy + (ty - p.dy) * K) * DAMP;
      p.dx += p.vx; p.dy += p.vy;
      p.t += (tt - p.t) * 0.12;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.01 || Math.abs(p.dx) + Math.abs(p.dy) > 0.05 || p.t > 0.01) moving = true;
    }
    draw(ic);
    return moving;
  }
  function loop() {
    raf = 0;
    scrollV *= 0.85;
    var any = false;
    icons.forEach(function (ic) {
      if (ic.live && ic.awake) ic.awake = step(ic);
      if (ic.live && ic.awake) any = true;
    });
    if (any || Math.abs(scrollV) > 0.2) raf = requestAnimationFrame(loop);
  }
  function wake() {
    icons.forEach(function (ic) { ic.awake = true; });
    if (!raf) raf = requestAnimationFrame(loop);
  }
  /* Tap / click: a soft outward pulse around the point. */
  function pulse(x, y) {
    icons.forEach(function (ic) {
      if (!ic.live) return;
      var r = ic.box.getBoundingClientRect();
      var px = (x - (r.left + window.scrollX)) / ic.s, py = (y - (r.top + window.scrollY)) / ic.s;
      ic.dots.forEach(function (p) {
        var ddx = p.x - px, ddy = p.y - py, dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < 160) {
          var f = 1 - dist / 160;
          p.vx += (ddx / (dist || 1)) * 2 * f;
          p.vy += (ddy / (dist || 1)) * 2 * f;
          p.t = Math.max(p.t, f * 0.35);
        }
      });
    });
    wake();
  }

  if (!reduce) {
    window.addEventListener("pointermove", function (e) {
      ptr.x = e.pageX; ptr.y = e.pageY; ptr.on = true; wake();
    }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      var t = e.touches[0]; if (!t) return;
      ptr.x = t.pageX; ptr.y = t.pageY; ptr.on = true; wake();
    }, { passive: true });
    window.addEventListener("touchend", function () { ptr.on = false; wake(); }, { passive: true });
    document.addEventListener("pointerleave", function () { ptr.on = false; wake(); });
    window.addEventListener("pointerdown", function (e) { pulse(e.pageX, e.pageY); }, { passive: true });
    /* Safari: no scroll-driven wobble; redrawing the dot canvases on every
       scroll frame made scrolling heavy there. */
    if (!SAFARI) window.addEventListener("scroll", function () {
      var y = window.scrollY; scrollV += (y - lastY) * 0.5; lastY = y;
      if (icons.some(function (ic) { return ic.live; })) wake();
    }, { passive: true });
  }

  inachPage(function (root) {
    var mine = [];
    (root || document).querySelectorAll(".pillars_image").forEach(function (box) {
      var img = box.querySelector("img"), m = img && /_(p\d)-base/.exec(img.getAttribute("src") || "");
      if (!m || !DATA[m[1]] || box.querySelector(".pillars_dots")) return;
      var ic = make(box, m[1]);
      icons.push(ic); mine.push(ic);
    });
    if (!mine.length) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        mine.forEach(function (ic) { if (ic.box === e.target) { ic.live = e.isIntersecting; if (ic.live) { size(ic); wake(); } } });
      });
    });
    var ro = new ResizeObserver(function () { mine.forEach(size); });
    mine.forEach(function (ic) { io.observe(ic.box); ro.observe(ic.box); });
    return function () {
      io.disconnect(); ro.disconnect();
      mine.forEach(function (ic) {
        ic.cv.remove(); if (ic.img) ic.img.style.visibility = "";
        var i = icons.indexOf(ic); if (i > -1) icons.splice(i, 1);
      });
    };
  });
})();
