// Felix Learning & Progress Hub — Synced Course Catalogs & Module Blueprints
// Synchronized with Engineering Lab v2.2 (70 lessons + Interview/Weakness DB) & TOEIC Learning Center v1.5.0 (11 Grammar Chapters + FSRS)

window.HUB_CATALOG = {
  "engineeringLab": {
    "appUrl": "https://felixfu100.github.io/engineering-lab/",
    "storageKey": "felix-engineering-lab-v2",
    "syncCfgKey": "felix-engineering-lab-sync-cfg",
    "gistFilename": "engineering-lab-felix-sync.json",
    "groups": [
      "電子學與類比",
      "數位電路",
      "Power 電源設計",
      "SI 訊號完整性",
      "PI 電源完整性",
      "PCB Layout / DFM",
      "高速介面與儲存",
      "EMI / EMC",
      "量測、驗證與 Debug",
      "IC Design / ASIC",
      "FPGA 與工程程式"
    ],
    "priority": [
      "L16",
      "L17",
      "L18",
      "L19",
      "L20",
      "L12",
      "L15",
      "L21",
      "L22",
      "L23",
      "L25",
      "L26",
      "L27",
      "L28",
      "L36",
      "L37",
      "L41",
      "L43",
      "L44",
      "L35",
      "L47",
      "L48"
    ],
    "weeks": [
      [
        "SI 傳輸線與反射",
        "L16 L17 L18 L19 L20",
        "F01 F02"
      ],
      [
        "Power 與轉換器",
        "L11 L12 L13 L14 L15",
        "F03 F04"
      ],
      [
        "PI 與電源時序",
        "L21 L22 L23 L24 L25",
        "F05"
      ],
      [
        "EMI/EMC 與回流",
        "L36 L37 L38 L39 L40",
        "F06"
      ],
      [
        "USB/PCIe/Ethernet",
        "L31 L32 L34",
        "F07 F08"
      ],
      [
        "DDR/NAND 與 Layout",
        "L33 L35 L26 L27 L28",
        "F09 F10"
      ],
      [
        "Bring-up / Debug / 量測",
        "L41 L42 L43 L44 L45",
        "F11 F12"
      ],
      [
        "電路、類比與選型補強",
        "L01 L02 L03 L04 L05 L29 L30",
        "F13 F14"
      ],
      [
        "數位、介面與 CMOS",
        "L06 L07 L08 L09 L10 L46",
        "F15"
      ],
      [
        "RTL / STA / CDC",
        "L47 L48",
        "F16 F17"
      ],
      [
        "Verification / APR",
        "L49 L50",
        "F18 F19"
      ],
      [
        "作品集與模擬面試",
        "L44 L45 L50",
        "F20"
      ]
    ],
    "projects": [
      [
        "P01 · 四層板設計",
        "Schematic → placement → stackup → routing → DRC/DFM → Gerber → bring-up。交付：原理圖、PCB、review checklist、實測驗證報告。"
      ],
      [
        "P02 · SI / PI 模擬",
        "用 LTspice 模擬 50 Ω 傳輸線、源端終端與 PDN 並聯反共振阻抗曲線。交付：假設、元件參數、波形曲線、分析與限制。"
      ],
      [
        "P03 · FPGA 介面系統",
        "Basys 3 / Artix-7：Counter、PWM、UART、SPI/I²C，整合 FIFO 與 ILA 除錯。交付：RTL、Self-checking Testbench、XDC、Timing Report。"
      ],
      [
        "P04 · 自動化測試治具",
        "Python pyserial / CSV 分析工具，自動掃描並統計電源 rail 或通訊介面裕度。交付：原始數據、可重現腳本、單元測試與 Error Log。"
      ],
      [
        "P05 · Debug 案例作品集",
        "挑選可公開且不涉機密的工程問題，以 Symptom → Hypothesis → Evidence → Root Cause → Regression 完整呈現。"
      ],
      [
        "P06 · NAND/Flash 驗證矩陣",
        "以讀 ID、時序模式、ECC status、pattern test、頻率/溫度角落建立完整驗證計畫與量測矩陣。"
      ]
    ],
    "lessons": [
      {
        "id": "L01",
        "group": 0,
        "title": "電阻、電容、電感與寄生效應",
        "en": "Resistor, capacitor, inductor & parasitics",
        "keywords": "ESR, ESL, SRF, DC bias, X7R, saturation current, DCR"
      },
      {
        "id": "L02",
        "group": 0,
        "title": "KCL、KVL 與等效電路",
        "en": "Circuit laws & equivalents",
        "keywords": "KCL, KVL, Thevenin, Norton, loading effect, input impedance"
      },
      {
        "id": "L03",
        "group": 0,
        "title": "RC/RL 暫態與濾波",
        "en": "Transient response & filters",
        "keywords": "time constant, cutoff frequency, -3 dB, settling time, pole"
      },
      {
        "id": "L04",
        "group": 0,
        "title": "二極體、BJT、MOSFET",
        "en": "Semiconductor devices",
        "keywords": "RDS(on), VGS(th), Qg, Miller plateau, SOA, body diode"
      },
      {
        "id": "L05",
        "group": 0,
        "title": "運算放大器與類比設計",
        "en": "Operational amplifiers",
        "keywords": "GBW, noise gain, slew rate, phase margin, CMRR, input offset"
      },
      {
        "id": "L06",
        "group": 1,
        "title": "數位邏輯與 Boolean 化簡",
        "en": "Digital logic & Boolean algebra",
        "keywords": "combinational logic, De Morgan, K-map, MUX, glitch, hazard"
      },
      {
        "id": "L07",
        "group": 1,
        "title": "Flip-flop、Setup/Hold 與亞穩態",
        "en": "Sequential timing & metastability",
        "keywords": "setup time, hold time, metastability, MTBF, CDC, 2-FF synchronizer"
      },
      {
        "id": "L08",
        "group": 1,
        "title": "Clock、Reset、FSM",
        "en": "Clock, reset & state machines",
        "keywords": "Moore, Mealy, reset synchronizer, clock gating, ICG, glitch-free"
      },
      {
        "id": "L09",
        "group": 1,
        "title": "Logic level、Pull-up 與 Level shift",
        "en": "Logic interfacing",
        "keywords": "VIH, VIL, VOH, VOL, noise margin, open-drain, Ioff, back-powering"
      },
      {
        "id": "L10",
        "group": 1,
        "title": "UART、I²C、SPI、RS-485",
        "en": "Low-speed serial interfaces",
        "keywords": "baud rate, CPOL, CPHA, clock stretching, differential bus, fail-safe bias"
      },
      {
        "id": "L11",
        "group": 2,
        "title": "LDO 與電源基礎",
        "en": "Linear regulators",
        "keywords": "dropout voltage, PSRR, quiescent current, thermal resistance, ESR stability"
      },
      {
        "id": "L12",
        "group": 2,
        "title": "Buck converter 設計",
        "en": "Step-down converter",
        "keywords": "duty cycle, CCM, DCM, inductor ripple, Isat, hot loop, bootstrap, SW node"
      },
      {
        "id": "L13",
        "group": 2,
        "title": "Boost、Buck-Boost 與拓撲",
        "en": "Switching topologies",
        "keywords": "RHP zero, boost, buck-boost, SEPIC, inrush current, input current"
      },
      {
        "id": "L14",
        "group": 2,
        "title": "效率、熱設計與保護",
        "en": "Efficiency, thermal & protection",
        "keywords": "conduction loss, switching loss, gate drive loss, thermal budget, OCP, OVP, UVLO, OTP"
      },
      {
        "id": "L15",
        "group": 2,
        "title": "電源迴路補償與負載暫態",
        "en": "Loop stability & load transient",
        "keywords": "Bode plot, phase margin, gain margin, crossover frequency, Type II/III, load transient"
      },
      {
        "id": "L16",
        "group": 3,
        "title": "傳輸線原理與回流路徑",
        "en": "Transmission line fundamentals",
        "keywords": "transmission line, propagation delay, rise time, return path, Telegrapher equations"
      },
      {
        "id": "L17",
        "group": 3,
        "title": "特性阻抗與 Stackup",
        "en": "Characteristic impedance",
        "keywords": "microstrip, stripline, Dk, Df, stackup, impedance coupon, field solver"
      },
      {
        "id": "L18",
        "group": 3,
        "title": "反射與終端匹配",
        "en": "Reflection & termination",
        "keywords": "reflection coefficient, source termination, parallel termination, Thevenin, bounce diagram"
      },
      {
        "id": "L19",
        "group": 3,
        "title": "串擾、差分訊號與回流",
        "en": "Crosstalk & differential signaling",
        "keywords": "NEXT, FEXT, mutual inductance, mutual capacitance, differential pair, mode conversion"
      },
      {
        "id": "L20",
        "group": 3,
        "title": "Eye diagram、Jitter、S-parameters",
        "en": "Eye, jitter & scattering parameters",
        "keywords": "UI, ISI, RJ, DJ, S21, S11, insertion loss, return loss, BER, CTLE, DFE"
      },
      {
        "id": "L21",
        "group": 4,
        "title": "PDN 與 Target impedance",
        "en": "Power distribution network",
        "keywords": "PDN, target impedance, VRM, bulk cap, MLCC, shunt-through VNA"
      },
      {
        "id": "L22",
        "group": 4,
        "title": "Decoupling、ESR、ESL 與反共振",
        "en": "Decoupling network",
        "keywords": "anti-resonance, mounting inductance, spreading inductance, loop inductance, DC bias"
      },
      {
        "id": "L23",
        "group": 4,
        "title": "Power sequencing、Reset、Brownout",
        "en": "Power sequencing",
        "keywords": "power-up sequence, ramp rate, monotonic, PGOOD, POR, brownout, latch-up"
      },
      {
        "id": "L24",
        "group": 4,
        "title": "IR drop、電流路徑與熱",
        "en": "DC power integrity",
        "keywords": "IR drop, sheet resistance, copper weight, remote sense, Kelvin measurement, necking"
      },
      {
        "id": "L25",
        "group": 4,
        "title": "PI 設計驗證與故障注入",
        "en": "PI validation",
        "keywords": "rail margin, ripple bandwidth, fault injection, corner testing, root cause"
      },
      {
        "id": "L26",
        "group": 5,
        "title": "PCB Stackup、Placement 與 DFM",
        "en": "PCB planning & manufacturability",
        "keywords": "stackup, placement, keepout, DFM, DFA, reference plane, aspect ratio"
      },
      {
        "id": "L27",
        "group": 5,
        "title": "Ground plane、Return path 與 Via",
        "en": "Return paths & vias",
        "keywords": "stitching via, plane split, via stub, antipad, backdrill, return current"
      },
      {
        "id": "L28",
        "group": 5,
        "title": "高速 Routing 與 Length matching",
        "en": "High-speed routing",
        "keywords": "length matching, skew, serpentine, intra-pair skew, inter-pair skew, propagation velocity"
      },
      {
        "id": "L29",
        "group": 5,
        "title": "Schematic review 與元件選型",
        "en": "Schematic review & selection",
        "keywords": "derating, worst-case analysis, abs max, pin strapping, errata, second source, BOM"
      },
      {
        "id": "L30",
        "group": 5,
        "title": "PCB 製造、組裝與 Design review",
        "en": "Manufacturing & design review",
        "keywords": "Gerber, ODB++, DRC, ERC, DFM, DFA, DFT, via-in-pad, fiducial, test point"
      },
      {
        "id": "L31",
        "group": 6,
        "title": "USB 介面與硬體設計",
        "en": "USB hardware",
        "keywords": "USB Type-C, USB PD, CC pin, VBUS, SuperSpeed, 90 ohm differential, ESD, mux"
      },
      {
        "id": "L32",
        "group": 6,
        "title": "PCIe Link、Equalization 與 Debug",
        "en": "PCI Express",
        "keywords": "LTSSM, RefClk, PERST#, AC coupling, TX/RX EQ, Gen3/Gen4/Gen5, 85 ohm, lane reversal"
      },
      {
        "id": "L33",
        "group": 6,
        "title": "DDR 記憶體介面與 Timing",
        "en": "DDR memory interface",
        "keywords": "DQ, DQS, source synchronous, Fly-by, ODT, Vref, write leveling, read training"
      },
      {
        "id": "L34",
        "group": 6,
        "title": "Ethernet PHY 與 Magnetics",
        "en": "Ethernet physical layer",
        "keywords": "MAC, PHY, MDIO, RGMII, SGMII, MDI, magnetics, center tap, Bob Smith termination"
      },
      {
        "id": "L35",
        "group": 6,
        "title": "NAND、ONFI、SPI Flash 與儲存系統",
        "en": "Flash interfaces & storage",
        "keywords": "raw NAND, eMMC, SPI NOR, ONFI, ECC, bad block, read disturb, wear leveling"
      },
      {
        "id": "L36",
        "group": 7,
        "title": "EMI/EMC 基礎與耦合機制",
        "en": "Electromagnetic compatibility",
        "keywords": "EMI, EMC, conducted emission, radiated emission, immunity, near-field, dv/dt, di/dt"
      },
      {
        "id": "L37",
        "group": 7,
        "title": "Common mode 與 Differential mode",
        "en": "Noise modes",
        "keywords": "common-mode current, differential-mode current, CMC, mode conversion, cable radiation"
      },
      {
        "id": "L38",
        "group": 7,
        "title": "EMI 濾波、Ferrite 與 Shielding",
        "en": "Filters & shielding",
        "keywords": "ferrite bead, LC filter, Middlebrook criterion, shielding, aperture, grounding inductance"
      },
      {
        "id": "L39",
        "group": 7,
        "title": "ESD、EFT、Surge 與保護",
        "en": "Transient immunity",
        "keywords": "ESD, IEC 61000-4-2, EFT, Surge, TVS, VRWM, VBR, Vclamp, dynamic resistance"
      },
      {
        "id": "L40",
        "group": 7,
        "title": "EMC 測試計畫與改善流程",
        "en": "EMC validation",
        "keywords": "pre-compliance, QP, AVG, RBW, margin, A/B/A testing, LISN, CISPR"
      },
      {
        "id": "L41",
        "group": 8,
        "title": "DMM、示波器、探棒與頻寬",
        "en": "Measurement fundamentals",
        "keywords": "bandwidth, rise time, ground spring, probe loading, aliasing, differential probe"
      },
      {
        "id": "L42",
        "group": 8,
        "title": "TDR、VNA 與量測校正",
        "en": "Time/frequency domain measurements",
        "keywords": "TDR, VNA, SOLT, TRL, reference plane, de-embedding, S-parameters"
      },
      {
        "id": "L43",
        "group": 8,
        "title": "Board bring-up SOP",
        "en": "Power-on & board bring-up",
        "keywords": "bring-up, current limit, continuity check, smoke test, rail check, strap, clock"
      },
      {
        "id": "L44",
        "group": 8,
        "title": "系統化 Debug、RCA 與 8D",
        "en": "Root cause analysis",
        "keywords": "RCA, 8D, 5 Why, fishbone, A-B-A swap, single variable, reproducer"
      },
      {
        "id": "L45",
        "group": 8,
        "title": "驗證計畫、報告與技術英文",
        "en": "Validation & technical communication",
        "keywords": "DVT, EVT, PVT, test plan, traceability, errata, ECN, PCN, technical report"
      },
      {
        "id": "L46",
        "group": 9,
        "title": "CMOS、Digital IC 與 ASIC flow",
        "en": "CMOS & ASIC flow",
        "keywords": "CMOS, dynamic power, leakage, PVT, synthesis, STA, physical design, tape-out"
      },
      {
        "id": "L47",
        "group": 9,
        "title": "Verilog、RTL 與 Synthesis",
        "en": "RTL design & synthesis",
        "keywords": "RTL, blocking, nonblocking, latch inference, synthesizable, lint, sensitivity list"
      },
      {
        "id": "L48",
        "group": 9,
        "title": "STA、CDC 與 Timing closure",
        "en": "Static timing analysis",
        "keywords": "STA, setup slack, hold slack, SDC, false path, multicycle path, clock uncertainty"
      },
      {
        "id": "L49",
        "group": 9,
        "title": "Verification、Testbench 與 DFT",
        "en": "Functional verification & test",
        "keywords": "testbench, self-checking, scoreboard, assertion, code coverage, functional coverage, DFT, scan chain"
      },
      {
        "id": "L50",
        "group": 9,
        "title": "APR、Signoff、晶片驗證與面試整合",
        "en": "Physical design & silicon validation",
        "keywords": "floorplan, placement, CTS, routing, DRC, LVS, IR drop, EM, post-silicon validation, bring-up"
      },
      {
        "id": "F01",
        "group": 10,
        "title": "FPGA 架構、Basys 3 與 Vivado",
        "en": "FPGA architecture & tool flow",
        "keywords": "LUT, FF, BRAM, DSP, Artix-7, XDC, synthesis, implementation, bitstream"
      },
      {
        "id": "F02",
        "group": 10,
        "title": "Verilog 語法、資料型別與組合電路",
        "en": "Verilog basics",
        "keywords": "module, wire, reg, signed, truncation, ALU, latch"
      },
      {
        "id": "F03",
        "group": 10,
        "title": "循序 RTL、Counter 與 Clock enable",
        "en": "Sequential RTL",
        "keywords": "counter, clock enable, divided clock, rollover, off-by-one, synchronous reset"
      },
      {
        "id": "F04",
        "group": 10,
        "title": "FSM 與交通號誌",
        "en": "Finite state machine",
        "keywords": "FSM, one-hot, binary encoding, debounce, synchronizer, default recovery"
      },
      {
        "id": "F05",
        "group": 10,
        "title": "PWM 與 LED 控制",
        "en": "Pulse width modulation",
        "keywords": "PWM, duty cycle, resolution, counter compare, double buffering, RC filter"
      },
      {
        "id": "F06",
        "group": 10,
        "title": "UART TX/RX 實作",
        "en": "UART controller",
        "keywords": "UART, 8N1, baud generator, oversampling, framing error, start bit"
      },
      {
        "id": "F07",
        "group": 10,
        "title": "SPI master 與 Flash 讀取",
        "en": "SPI master",
        "keywords": "SPI, SCLK, MOSI, MISO, CS, CPOL, CPHA, JEDEC ID"
      },
      {
        "id": "F08",
        "group": 10,
        "title": "I²C master 與 Open-drain",
        "en": "I²C controller",
        "keywords": "I2C, open-drain, IOBUF, tri-state, START, STOP, ACK, clock stretching"
      },
      {
        "id": "F09",
        "group": 10,
        "title": "XADC 與類比資料擷取",
        "en": "ADC acquisition",
        "keywords": "XADC, LSB, Nyquist, anti-aliasing, ENOB, SNR, offset calibration"
      },
      {
        "id": "F10",
        "group": 10,
        "title": "ILA 邏輯分析與 FPGA Debug",
        "en": "Integrated logic analyzer",
        "keywords": "ILA, VIO, trigger, capture depth, mark_debug, BRAM, timing impact"
      },
      {
        "id": "F11",
        "group": 10,
        "title": "VGA Timing 與顯示輸出",
        "en": "Video timing",
        "keywords": "VGA, pixel clock, Hsync, Vsync, front porch, back porch, blanking, color bar"
      },
      {
        "id": "F12",
        "group": 10,
        "title": "BRAM、FIFO 與資料緩衝",
        "en": "Memory & buffering",
        "keywords": "BRAM, Sync FIFO, Async FIFO, Gray code, full/empty, backpressure, FWFT"
      },
      {
        "id": "F13",
        "group": 10,
        "title": "Python 工程自動化與資料處理",
        "en": "Python for engineering",
        "keywords": "Python, CSV, statistics, pathlib, argparse, reproducible, outlier, raw data"
      },
      {
        "id": "F14",
        "group": 10,
        "title": "Python Serial 與測試治具",
        "en": "Serial automation",
        "keywords": "pyserial, SCPI, VISA, timeout, retry, timestamp, structured logging"
      },
      {
        "id": "F15",
        "group": 10,
        "title": "SystemVerilog 與驗證入門",
        "en": "SystemVerilog verification",
        "keywords": "SystemVerilog, logic, always_comb, always_ff, interface, SVA, functional coverage"
      },
      {
        "id": "F16",
        "group": 10,
        "title": "C 語言、Register map 與 MMIO",
        "en": "Embedded C & register map",
        "keywords": "volatile, bitmask, MMIO, W1C, endianness, read-modify-write, memory barrier"
      },
      {
        "id": "F17",
        "group": 10,
        "title": "Tcl 與 Vivado 建置腳本",
        "en": "Tcl build automation",
        "keywords": "Tcl, non-project mode, XDC, create_clock, reproducible build, CI"
      },
      {
        "id": "F18",
        "group": 10,
        "title": "VHDL 閱讀與 RTL 移植",
        "en": "VHDL literacy",
        "keywords": "VHDL, entity, architecture, process, signal, variable, std_logic_vector, numeric_std"
      },
      {
        "id": "F19",
        "group": 10,
        "title": "RISC-V 與簡化 SoC",
        "en": "RISC-V & SoC integration",
        "keywords": "RISC-V, ISA, microarchitecture, datapath, pipeline, bus, AXI, Wishbone, interrupt"
      },
      {
        "id": "F20",
        "group": 10,
        "title": "FPGA 系統整合與 Timing closure",
        "en": "System integration & timing closure",
        "keywords": "system integration, WNS, WHS, CDC, regression, portfolio, timing closure"
      }
    ],
    "version": "v2.2",
    "features": [
      "70 堂硬體研發與 FPGA 教材",
      "AhaBoard 風格 AI 動態白板家教 (全 70 堂)",
      "企業面試實戰研究與弱點資料庫"
    ]
  },
  "toeicCenter": {
    "appUrl": "https://felixfu100.github.io/toeic-learning-center/",
    "idbName": "ToeicLearningCenterDB",
    "driveCfgKey": "toeic_gdrive_sync_config_v1",
    "driveFileName": "toeic-learning-db.json",
    "defaultExamDate": "2027-02-21",
    "defaultDailyTarget": 20,
    "quota": [
      {
        "key": "core",
        "label": "TOEIC 核心高頻",
        "count": 8
      },
      {
        "key": "business_mid",
        "label": "中階商務",
        "count": 5
      },
      {
        "key": "upper_mid",
        "label": "中高階進階",
        "count": 4
      },
      {
        "key": "collocation",
        "label": "固定搭配與片語",
        "count": 3
      }
    ],
    "categories": [
      "商務與辦公室",
      "人力資源",
      "財務與會計",
      "採購與物流",
      "製造與品質管理",
      "科技與工程",
      "客戶服務",
      "行銷與業務",
      "旅遊與交通",
      "合約及行政管理"
    ],
    "tracks": [
      {
        "id": "T01",
        "phase": "基礎穩固",
        "title": "核心高頻字彙與詞性辨識 (600→700)",
        "targetWords": 400,
        "estHours": 16
      },
      {
        "id": "T02",
        "phase": "商務實戰",
        "title": "Part 5 文法結構與固定搭配強化",
        "targetWords": 300,
        "estHours": 14
      },
      {
        "id": "T03",
        "phase": "聽力突破",
        "title": "Part 1–2 關鍵問句與 Part 3–4 商務對話精聽",
        "targetWords": 200,
        "estHours": 18
      },
      {
        "id": "T04",
        "phase": "閱讀提速",
        "title": "Part 6 篇章填空與 Part 7 多篇雙/三文閱讀",
        "targetWords": 200,
        "estHours": 20
      },
      {
        "id": "T05",
        "phase": "工程英文",
        "title": "硬體研發 / DVT / EMI / 空中英語教室閱讀",
        "targetWords": 150,
        "estHours": 12
      },
      {
        "id": "T06",
        "phase": "模考衝刺",
        "title": "全真 200 題限時模擬考與錯題本檢討 (800+)",
        "targetWords": 150,
        "estHours": 20
      }
    ],
    "milestones": [
      {
        "score": 600,
        "label": "起點基準線",
        "desc": "建立每日 20 字 FSRS 習慣"
      },
      {
        "score": 700,
        "label": "商務溝通達標",
        "desc": "Part 5 正確率 ≥ 80%、核心字彙完成"
      },
      {
        "score": 800,
        "label": "短期目標分數",
        "desc": "聽力 420+ / 閱讀 380+、全真模考穩定達標"
      },
      {
        "score": 900,
        "label": "長期金色證書",
        "desc": "流利閱讀技術規格與跨國會議溝通"
      }
    ],
    "version": "v1.5.0",
    "features": [
      "FSRS 每日 20 單字與弱點驗收",
      "11 章 AI 互動文法白板教練 (Priority 1–3)",
      "30 題個人化文法診斷、SRS 與錯題本",
      "空中英語教室自動拆章截圖教材庫"
    ],
    "grammarChapters": [
      {
        "id": "gram-03-nouns-countability",
        "ch": 1,
        "priority": 1,
        "titleZh": "名詞、冠詞與限定詞",
        "category": "名詞與限定詞",
        "freq": "極高頻",
        "note": "第20課補強最高優先"
      },
      {
        "id": "gram-05-parts-of-speech",
        "ch": 2,
        "priority": 1,
        "titleZh": "詞性辨識與句子結構",
        "category": "詞性與結構",
        "freq": "極高頻",
        "note": "Part 5 最高占比核心"
      },
      {
        "id": "gram-07-verb-tenses",
        "ch": 3,
        "priority": 1,
        "titleZh": "十二時態混合應用與時間軸",
        "category": "時態混合",
        "freq": "極高頻",
        "note": "第16/17課完成式強化"
      },
      {
        "id": "gram-08-passive-voice",
        "ch": 4,
        "priority": 2,
        "titleZh": "主動與被動語態深度釐清",
        "category": "動詞語態",
        "freq": "極高頻",
        "note": "Vpp 狀態 vs 被動動作"
      },
      {
        "id": "gram-04-subject-verb-agreement",
        "ch": 5,
        "priority": 2,
        "titleZh": "主詞與動詞一致性",
        "category": "句子骨架",
        "freq": "極高頻",
        "note": "介系詞濾波與關代一致"
      },
      {
        "id": "gram-06-participle-adjectives",
        "ch": 6,
        "priority": 2,
        "titleZh": "形容詞與副詞完全辨析",
        "category": "修飾語",
        "freq": "高頻",
        "note": "第22課補強與易混淆副詞"
      },
      {
        "id": "gram-10-conjunctions-prepositions",
        "ch": 7,
        "priority": 3,
        "titleZh": "連接詞 vs. 介系詞 vs. 轉折副詞",
        "category": "邏輯轉折",
        "freq": "極高頻",
        "note": "Part 5/6 邏輯連接"
      },
      {
        "id": "gram-02-gerunds-infinitives",
        "ch": 8,
        "priority": 3,
        "titleZh": "動名詞 (V-ing) 與不定詞 (to V)",
        "category": "動詞變化",
        "freq": "極高頻",
        "note": "介系詞 to + V-ing 陷阱"
      },
      {
        "id": "gram-01-relative-pronouns",
        "ch": 9,
        "priority": 3,
        "titleZh": "關係代名詞與關係子句",
        "category": "子句結構",
        "freq": "極高頻",
        "note": "逗號禁 that / whose / what"
      },
      {
        "id": "gram-09-participle-clauses",
        "ch": 10,
        "priority": 3,
        "titleZh": "分詞構句與簡化子句",
        "category": "高階句型",
        "freq": "高頻",
        "note": "句首分詞看逗號後主詞"
      },
      {
        "id": "gram-11-modal-verbs",
        "ch": 11,
        "priority": 3,
        "titleZh": "助動詞與過去推測 (Modal Verbs)",
        "category": "助動詞",
        "freq": "高頻",
        "note": "Modal + have + Vpp"
      }
    ]
  },
  "starterBooks": [
    {
      "id": "book-hsdd",
      "title": "High-Speed Digital Design: A Handbook of Black Magic",
      "author": "Howard Johnson & Martin Graham",
      "category": "硬體與工程",
      "unit": "頁",
      "total": 447,
      "current": 45,
      "status": "reading",
      "targetDate": "2027-03-31",
      "linkedModule": "engineering-lab",
      "rating": 5,
      "notes": [
        {
          "id": "n-hsdd-1",
          "date": "2026-12-18",
          "page": "p.12-28",
          "tag": "核心觀念",
          "text": "高頻訊號關心的是上升時間 (tr) 而非時脈頻率；當走線延遲大於 tr/6 就必須以傳輸線與回流路徑思維設計。"
        }
      ],
      "createdAt": "2026-12-15T00:00:00.000Z",
      "updatedAt": "2026-12-18T12:00:00.000Z"
    },
    {
      "id": "book-atomic",
      "title": "原子習慣 (Atomic Habits)",
      "author": "James Clear",
      "category": "方法與成長",
      "unit": "頁",
      "total": 320,
      "current": 112,
      "status": "reading",
      "targetDate": "2027-01-31",
      "linkedModule": "reading-studio",
      "rating": 5,
      "notes": [
        {
          "id": "n-atomic-1",
          "date": "2026-12-17",
          "page": "Ch.4",
          "tag": "行動清單",
          "text": "習慣堆疊：每天早上通勤一坐下就打開 TOEIC FSRS 複習 15 分鐘；晚上 20:30 泡杯水後立即進入 Engineering Lab 50 分鐘深度專注。"
        }
      ],
      "createdAt": "2026-12-10T00:00:00.000Z",
      "updatedAt": "2026-12-17T14:00:00.000Z"
    },
    {
      "id": "book-sc-monthly",
      "title": "空中英語教室 · 科技與商務精讀專題",
      "author": "Studio Classroom",
      "category": "英文閱讀",
      "unit": "篇",
      "total": 24,
      "current": 4,
      "status": "reading",
      "targetDate": "2027-02-20",
      "linkedModule": "toeic-center",
      "rating": 4,
      "notes": [
        {
          "id": "n-sc-1",
          "date": "2026-12-18",
          "page": "Unit 4",
          "tag": "英文搭配",
          "text": "Edge computing lowers latency and reduces bandwidth costs across industrial applications."
        }
      ],
      "createdAt": "2026-12-12T00:00:00.000Z",
      "updatedAt": "2026-12-18T15:00:00.000Z"
    },
    {
      "id": "book-art-electronics",
      "title": "The Art of Electronics (3rd Ed.) — 精選章節",
      "author": "Paul Horowitz & Winfield Hill",
      "category": "硬體與工程",
      "unit": "章",
      "total": 15,
      "current": 0,
      "status": "queued",
      "targetDate": "2027-06-30",
      "linkedModule": "engineering-lab",
      "rating": 5,
      "notes": [],
      "createdAt": "2026-12-16T00:00:00.000Z",
      "updatedAt": "2026-12-16T00:00:00.000Z"
    }
  ],
  "expansionBlueprints": [
    {
      "id": "job-hunt",
      "name": "投遞履歷與求職追蹤平台",
      "shortName": "求職進度",
      "icon": "💼",
      "color": "#d97706",
      "category": "職涯發展",
      "status": "planned",
      "description": "追蹤履歷版本、目標公司清單、投遞紀錄、技術面試準備、系統面試複盤與 Offer 評估。獨立平台完成後可直接填入網址與同步源自動串接。",
      "appUrl": "",
      "syncAdapter": "manual",
      "syncConfig": {
        "storageKey": "felix-job-hunt-v1",
        "gistFilename": "job-hunt-felix-sync.json",
        "endpointUrl": ""
      },
      "weeklyGoalHours": 4,
      "unitLabel": "項里程碑",
      "items": [
        {
          "id": "JH01",
          "group": "履歷與作品集",
          "title": "完成硬體研發中英文履歷初稿與量化成果整理",
          "done": false
        },
        {
          "id": "JH02",
          "group": "履歷與作品集",
          "title": "整理 SI/PI 與 Debug RCA 案例作品集（不涉機密）",
          "done": false
        },
        {
          "id": "JH03",
          "group": "履歷與作品集",
          "title": "更新 LinkedIn 英文檔案與關鍵字 (SI/PI, Power, PCB, FPGA)",
          "done": false
        },
        {
          "id": "JH04",
          "group": "目標鎖定",
          "title": "建立 15 家目標 IC Design / 系統大廠職缺矩陣",
          "done": false
        },
        {
          "id": "JH05",
          "group": "投遞與面試",
          "title": "首批精準投遞 5 家目標公司並追蹤進度",
          "done": false
        },
        {
          "id": "JH06",
          "group": "投遞與面試",
          "title": "完成 3 次 90 秒英文技術題模擬面試與白板練習",
          "done": false
        }
      ]
    },
    {
      "id": "fitness-tracker",
      "name": "運動健身進度控管平台",
      "shortName": "運動健身",
      "icon": "🏋️",
      "color": "#e11d48",
      "category": "健康體能",
      "status": "planned",
      "description": "控管每週重訓與有氧課表、體重體脂趨勢、核心力量漸進超負荷 (Progressive Overload) 與恢復睡眠。待獨立健身 App 完成後即可無縫導入即時數據。",
      "appUrl": "",
      "syncAdapter": "manual",
      "syncConfig": {
        "storageKey": "felix-fitness-tracker-v1",
        "gistFilename": "fitness-felix-sync.json",
        "endpointUrl": ""
      },
      "weeklyGoalHours": 4,
      "unitLabel": "項訓練目標",
      "items": [
        {
          "id": "FT01",
          "group": "週期習慣",
          "title": "建立每週 3 次阻力訓練 + 2 次 Zone 2 有氧節奏",
          "done": false
        },
        {
          "id": "FT02",
          "group": "肌力基礎",
          "title": "完成上肢推/拉、下肢與核心 4 分化課表記錄",
          "done": false
        },
        {
          "id": "FT03",
          "group": "體態監控",
          "title": "每週固定量測體重、體脂率與腰圍趨勢",
          "done": false
        },
        {
          "id": "FT04",
          "group": "恢復與營養",
          "title": "達成每日蛋白質攝取與 7 小時以上睡眠目標",
          "done": false
        }
      ]
    }
  ]
};
