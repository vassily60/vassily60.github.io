---
title: "8-bit Microcontroller Core"
description: "Putting it all together: a complete 8-bit accumulator-based microcontroller core designed, laid out and verified at the transistor level in 65 nm."
weight: 10
featured: true
group: "digital-vlsi"
cover:
  image: "/images/microcontroller/core-layout.png"
---

<br>

## Project Overview

This project is the final step of a semester-long VLSI effort, and the most satisfying one: putting everything together. Over the previous projects I designed an [8-bit adder](/projects/8bitadder/), an [8-bit barrel shifter](/projects/8bitbarrelshifter/), an [8x8 SRAM](/projects/8x8sram/) and a [PLA instruction decoder](/projects/instruction_decoder/), each one transistor by transistor in Cadence. Here, they all come together into a working **8-bit accumulator-based microcontroller core** in a 65 nm process.

The core runs one 6-bit instruction per clock cycle. The first 3 bits are the opcode, giving eight instructions: `NOP`, `LOAD`, `STORE`, `GET`, `PUT`, `ADD`, `SUB` and `SHIFT`. The other 3 bits are either a memory address or a shift amount. Everything is driven by two non-overlapping clock phases, `phi1` and `phi2`, and the core talks to the outside world through an 8-bit bidirectional bus.

<br>

## Architecture

The block diagram below shows how the pieces fit together. The accumulator value goes through the shifter, then into the adder, where it is combined with an operand coming from memory. The 3-to-1 mux then picks which result (memory, adder or shifter) gets written back into the accumulator latch. Finally, the bus driver lets the accumulator value go out onto the shared bus when needed.

![Block diagram of the microcontroller core: memory, latches, shifter, adder, mux and bus driver around a shared bus.](/images/MicrocontrollerArchitecture.png)

The two clock phases keep everything in order. During `phi1`, the input latches open, operands are read from memory and the decoder's control signals are latched. The data then propagates through the shifter, adder and mux. During `phi2`, the result is captured by the accumulator latch, while the SRAM bitlines are precharged for the next read.

<br>

## The Building Blocks

Each block was designed, laid out and verified on its own before integration. Here is a quick recap (each one has its own project page with more details):

- **[Adder/subtractor](/projects/8bitadder/):** an 8-bit ripple-carry adder. XOR gates on the B input turn it into a subtractor, and it also generates a signed overflow flag. Critical path: 370 ps.
- **[Barrel shifter](/projects/8bitbarrelshifter/):** three stages of 2-to-1 muxes that shift left by 1, 2 and 4 bits, covering every shift from 0 to 7. Critical path: 46.2 ps.
- **[8x8 SRAM](/projects/8x8sram/):** 8 bytes of memory with a 3-to-8 row decoder, precharge, write drivers and differential sense amplifiers. Internal read path: about 120 ps.
- **[Instruction decoder](/projects/instruction_decoder/):** a pseudo-NMOS PLA that turns the opcode into all the control signals, plus the latches, the 3-to-1 mux and the tristate bus driver.

The overall schematic connects all these blocks. On top of the datapath, it includes the clock buffers for `phi1` and `phi2`, and a few AND gates that only pass the shift amount during a `SHIFT` and gate the memory write with the clock.

![Overall schematic of the microcontroller core.](/images/microcontroller/core-schematic.png)

<br>

## Layout

The final layout places each block close to the ones it talks to, so the datapath (latch → shifter → adder → mux → latch → bus driver) flows from top to bottom on the right side. The decoder sits at the top left and the SRAM at the bottom left. The labeled floorplan makes it easier to read, and the full layout is shown right after.

![Floorplan of the core layout with each block labeled.](/images/microcontroller/core-floorplan.png)

![Full physical layout of the microcontroller core.](/images/microcontroller/core-layout.png)

<br>

## Running a Program

With everything connected, it was time to run a real program. I wrote a small test that exercises the whole instruction set:

1. `LOAD 0` and `LOAD 1` write the values **5** and **3** from the bus into memory.
2. `GET 0` reads 5 back into the accumulator.
3. `ADD 1` computes 5 + 3 = **8**, then `SUB 1` computes 8 − 3 = **5**.
4. `SHIFT 2` shifts left by two: 5 << 2 = **20**.
5. `PUT 2` writes 20 to memory, and `STORE 2` reads it back out onto the bus.

To make the waveforms readable, I combined the 8 bus bits and the 8 accumulator bits into a single decimal value each. The accumulator steps through 5 → 8 → 5 → 20 exactly as expected, and the bus carries 20 at the end.

![Full test program: the bus and accumulator values over 200 ns of simulation.](/images/microcontroller/full-program.png)

Zooming in on the arithmetic, the accumulator updates on each `phi2` edge: 8 at 71 ns, 5 at 91 ns and 20 at 111 ns.

![ADD, SUB, SHIFT, PUT and STORE: the accumulator steps from 5 to 8, back to 5, then to 20.](/images/microcontroller/arithmetic-sequence.png)

<br>

## How Fast Can It Go?

I expected the adder to be the slowest part, but the answer is a bit more interesting. The worst case is a `SUB` with a full borrow ripple (128 − 128 = 0). It combines an SRAM read of the operand, the XOR gates inverting every input bit, and the carry rippling through all 8 bits. From the clock edge to the accumulator input, it takes **683 ps**, about 2.7× longer than a simple `ADD` with a full carry ripple (250 ps).

![Critical-path measurement for SUB: 683 ps from the clock edge to the mux output.](/images/microcontroller/critical-path-sub.png)

To find the real limit, I ran a program packed with worst-case operations and kept shortening the clock period. The core still ran correctly at **0.8 ns, or 1.25 GHz**.

![Correct operation at a 0.8 ns clock period (1.25 GHz).](/images/microcontroller/at-speed-1p25ghz.png)

Past that point things fall apart. At 0.6 ns (1.67 GHz) the two clock phases start to overlap and data races through the accumulator latch. At 0.5 ns (2 GHz) the buffered clock is reduced to a triangle that barely reaches 1 V, and the SRAM read no longer finishes in time. You can see the bus values turn into rounded humps that never settle, so the core latches wrong operands. The lesson: at high speed, the **memory read path and the clock slew** set the limit, not the ALU.

![Failure at a 0.5 ns clock period (2 GHz): SRAM reads no longer complete and the results go wrong.](/images/microcontroller/failure-2ghz.png)

<br>

## Power Consumption

At 500 MHz and 1 V, the typical test program draws an average of **789.9 µW**, which is about **1.58 pJ per instruction**. I also measured each instruction on its own, choosing data that maximizes switching. `SUB` is the most expensive (933.1 µW), because every accumulator bit toggles and the borrow ripples through the full adder. `STORE` comes second (896.7 µW), since the SRAM read driver swings the entire bus. `SHIFT` is the cheapest (616.1 µW).

![Average power per instruction at a 2 ns clock period.](/images/microcontroller/power-per-opcode.png)

Looking at the supply current is quite revealing. The spikes are the dynamic current at each clock edge, but the current never drops to zero between them. That 0.55–0.75 mA floor is static current from the always-on pull-ups of the pseudo-NMOS PLA, and it makes up roughly 70–80 % of the total power at 500 MHz. It is the price paid for a compact and fast decoder.

![Supply current over time: spikes at each clock edge on top of a static current floor.](/images/microcontroller/supply-current.png)

<br>

## Post-Layout Simulation

Finally, I extracted the parasitics from the layout and ran the same test program again. The extracted core reproduces the schematic results exactly: 5 → 8 → 5 → 20, with 20 on the bus at the end.

![Post-layout simulation of the test program, matching the schematic results.](/images/microcontroller/extracted-program.png)

As expected, the wiring capacitance slows everything down. The `ADD` critical path grows from 250 ps to **616 ps**.

![Post-layout critical path for ADD: 616 ps from the clock edge to the mux output.](/images/microcontroller/extracted-critical-path-add.png)

| | Schematic | Extracted layout |
|---|---|---|
| Working clock speed | 1.25 GHz | 0.75 GHz |
| Critical path (ADD) | 250 ps | 616 ps |
| Critical path (SUB) | 683 ps | 1048.5 ps |

The `SUB` path goes over a nanosecond, and the maximum working clock drops from 1.25 GHz to 0.75 GHz. It is a good reminder of how much the wires matter once the circuit is actually drawn.

<br>

## Conclusion & Final Notes

Seeing the accumulator step through 5 → 8 → 5 → 20 after weeks of designing adders, shifters and memory cells one transistor at a time was very rewarding. Every block was designed, laid out and simulated on its own, and in the end they all worked together as a real processor core, both in schematic and after layout extraction.

There is still room for improvement. A carry-lookahead or carry-select adder would shorten the critical path. Stronger clock buffers would keep the clock edges sharp at high frequency. A faster SRAM precharge and read path would allow a shorter cycle time.

📄 [Read the full project report (PDF)](/papers/MicrocontrollerCoreFullReport.pdf)
