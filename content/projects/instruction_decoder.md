---
title: "PLA Instruction Decoder"
description: "A pseudo-NMOS PLA instruction decoder, along with the latch, 3-to-1 multiplexer and bus driver needed to complete an 8-bit microcontroller core."
weight: 12
group: "digital-vlsi"
cover:
  image: "/images/microcontroller/pla-layout.png"
---

<br>

## Project Overview

This project covers the last blocks needed to complete my 8-bit [microcontroller core](/projects/microcontroller_core/). The [adder](/projects/8bitadder/), [barrel shifter](/projects/8bitbarrelshifter/) and [SRAM](/projects/8x8sram/) were already done. What was still missing was the **instruction decoder**, which tells every other block what to do, and three smaller supporting blocks: an 8-bit level-sensitive latch, an 8-bit 3-to-1 multiplexer and an 8-bit bus driver.

To keep things manageable in Cadence, each supporting block was designed as a single-bit cell first and then replicated 8 times.

<br>

## Level-Sensitive Latch

The latch uses three inverters (storage, feedback and an output buffer) and two transmission gates, one at the input and one closing the feedback loop. When the clock is high, the input flows straight through. When it is low, the input is cut off and the feedback loop holds the value.

![Schematic of the 1-bit level-sensitive latch with two transmission gates.](/images/microcontroller/latch-1bit.png)

The latches hold the accumulator value and the control signals, so the whole core depends on them working properly. The simulation below checks that the output follows the input while the clock is high and holds its value otherwise.

![Testbench simulation of the 1-bit latch.](/images/microcontroller/latch-simulation.png)

<br>

## 3-to-1 Multiplexer

The 3-to-1 mux chooses what gets written into the accumulator: the value from memory, the adder result or the shifter result. It is simply two 2-to-1 muxes in a row, with the same transistor sizing as the muxes in the barrel shifter.

![Schematic of the 1-bit 3-to-1 multiplexer built from two 2-to-1 muxes.](/images/microcontroller/mux-3to1-1bit.png)

<br>

## Bus Driver

The bus driver is a tristate buffer. It lets the core drive the shared bus when needed, and otherwise releases it (high impedance) so the memory or the outside world can use it instead.

![Transistor-level schematic of the 1-bit tristate bus driver.](/images/microcontroller/bus-driver-1bit.png)

<br>

## The Instruction Decoder (PLA)

The decoder is the brain of the core. It reads the 3-bit opcode and turns it into the control signals for the rest of the datapath: which mux input to select, whether to subtract, when to read or write memory, and who gets to drive the bus.

I implemented it as a **pseudo-NMOS PLA** (programmable logic array). First, I minimized the logic with Espresso, then mapped it onto an AND plane and an OR plane. Each line has a weak always-on PMOS pull-up (150 nm wide), and the NMOS transistors doing the logic are 240 nm wide, so the lines pull down quickly without being left floating.

![The AND plane of the PLA.](/images/microcontroller/pla-and-plane.png)

![The OR plane of the PLA.](/images/microcontroller/pla-or-plane.png)

Then I added inverters at the output of each OR column to get the correct polarity. I also buffered the inputs with two inverters each, so they can drive the many gates in the AND plane without slowing down. The full schematic and layout are shown below.

![Full PLA schematic with input buffers, the AND/OR planes and output inverters.](/images/microcontroller/pla-schematic.png)

![Physical layout of the complete PLA.](/images/microcontroller/pla-layout.png)

The pseudo-NMOS style keeps the PLA compact and fast, but it has a cost: the pull-ups are always on, so the decoder draws static current even when nothing is switching. This shows up clearly later, in the power measurements of the full core.

<br>

## Verification

To verify the decoder, I stepped the opcode through all eight values (10 ns each) and checked every output against the expected truth table:

| Opcode | Instruction | sub | mux (mem / add / shift) | byp | drv | rd | wr | ldb | stb |
|---|---|---|---|---|---|---|---|---|---|
| 000 | NOP   | 0 | 0 / 0 / 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| 001 | LOAD  | 0 | 0 / 0 / 1 | 1 | 0 | 0 | 1 | 1 | 0 |
| 010 | STORE | 0 | 0 / 0 / 1 | 1 | 0 | 1 | 0 | 0 | 1 |
| 011 | GET   | 0 | 1 / 0 / 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| 100 | PUT   | 0 | 0 / 0 / 1 | 1 | 1 | 0 | 1 | 0 | 0 |
| 101 | ADD   | 0 | 0 / 1 / 0 | 1 | 0 | 1 | 0 | 0 | 0 |
| 110 | SUB   | 1 | 0 / 1 / 0 | 1 | 0 | 1 | 0 | 0 | 0 |
| 111 | SHIFT | 0 | 0 / 0 / 1 | 0 | 0 | 0 | 0 | 0 | 0 |

The bus and memory outputs behave as expected: `drv` is high only for `PUT`, `ldb` only for `LOAD` and `stb` only for `STORE`, while `rd` is high for `STORE`, `GET`, `ADD` and `SUB`.

![Decoder bus and memory outputs: drv high only for PUT, ldb only for LOAD, stb only for STORE.](/images/microcontroller/decoder-bus-outputs.png)

The mux select lines are one-hot: memory for `GET`, the adder for `ADD` and `SUB`, and the shifter for everything else. `sub` is only high for `SUB`, and `wr` for `LOAD` and `PUT`.

![Decoder mux-select, subtract and write outputs as the opcode steps through all eight instructions.](/images/microcontroller/decoder-mux-outputs.png)

You can spot a few short glitches at the opcode boundaries. These are static hazards, a classic side effect of pseudo-NMOS logic. In the core they are harmless, because every control output is latched or gated by `phi1` before it reaches the datapath.

<br>

## Conclusion & Final Notes

With the decoder and its three supporting blocks done, every piece of the microcontroller was finally ready. The PLA correctly decodes all eight instructions, and the latch, mux and bus driver give the datapath the storage, routing and bus control it needs. The next step was to put everything together, which you can read about in the [microcontroller core](/projects/microcontroller_core/) project.

📄 [Read the full project report (PDF)](/papers/PS9%20VLSI%20Instruction%20Decoder%20%281%29.pdf)
