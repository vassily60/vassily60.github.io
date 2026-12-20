---
title: "8x8 SRAM"
description: "A transistor-level 8x8 static RAM with a 3-to-8 decoder, precharge circuitry, differential sensing, and read/write drivers."
weight: 15
featured: true
group: "digital-vlsi"
cover:
  image: "/images/sram/array-layout.png"
---

<br>

## Project Overview

This project is a transistor-level **8-row by 8-column SRAM**. Each selected row contains 8 memory bits, while each column provides complementary `bit` and `bit_bar` lines. The array organization also mirrors the physical layout, which makes the schematic and routing easier to follow.

The complete system combines the memory array, a 3-to-8 row decoder, eight precharge sections, eight write drivers, eight read paths, and the clock/control signals that sequence operations.

![The 8x8 SRAM physical layout.](/images/sram/array-layout.png)

![The transistor-level 8x8 SRAM schematic.](/images/sram/array-schematic.png)

<br>

## 3-to-8 Row Decoder

Three address inputs are required to select one of eight rows. I implemented a one-hot 3-to-8 decoder using three inverters and eight AND gates. Each AND gate receives the three address variables or their complements, plus `phi1`, so the selected wordline is activated at the correct clock phase.

![The 3-to-8 row decoder.](/images/sram/decoder.png)

![The split 3-input and 2-input AND-gate stages.](/images/sram/and-gates.png)

A four-input AND gate is more difficult to implement directly because of its transistor stack. Splitting each gate into a 3-input stage and a 2-input stage reduces stack latency while preserving the one-hot decoding behavior.

<br>

## Precharge and Bit-Line Biasing

Before a read or write, each complementary bit-line pair must begin in a known, charged state. The design uses one precharge section for every column: two PMOS transistors connect `bit` and `bit_bar` to the supply when `phi2_bar` is asserted.

The PMOS devices were sized with a **400 nm width** to charge each pair efficiently and quickly.

![The eight precharge components.](/images/sram/precharge.png)

This precharge network is an important part of the timing budget. In simulation, the precharge phase itself was approximately **70 ps**.

<br>

## Write Drivers

Each column has an independent write driver. The driver contains one inverted tristate buffer and one non-inverted tristate buffer, and both are enabled by `phi1`. Together they place the incoming data and its complement onto `bit` and `bit_bar`.

![The one-column write-driver schematic.](/images/sram/write-driver.png)

![The complementary tristate buffers used to drive the bit lines.](/images/sram/tristate-buffer.png)

For a write test in which a zero was written into a memory cell, the delay between wordline selection by `phi1` and the value being written into the cell was approximately **58 ps**.

<br>

## Differential Read Path

Reading an SRAM cell is different from driving a value onto a bus. The stored cell produces only a small difference between the selected column's `bit` and `bit_bar` lines, so the read path uses a differential sense amplifier to amplify that difference.

The amplifier output then enters a tristate buffer. In this case the buffer is enabled by `mem_read`, which makes the recovered data appear on `dout`.

![The transistor-level differential sense amplifier.](/images/sram/sense-amplifier.png)

The differential sense-amplifier stage had a simulated delay of approximately **50 ps**.

## Overall Memory Control Schematic

Putting all the pieces together, we get the schematic below. It includes all the elements discussed above, and now it is only a matter of connecting and activating the control signals in the correct sequence to perform a read or write operation.

![The overall memory control schematic, integrating the array, decoder, precharge, and read/write circuitry.](/images/sram/overall-schematic.png)

<br>

## Write and Read Test

The first functional test wrote the first row of the memory and then read it back. Address `000` selected row 1, and `din<7:0>` used a pattern with even bits high and odd bits low.

The control sequence first enabled a write, followed by a read:

- `phi1` and `phi2`: write operation from 0 to 60 ns
- `mem_read`: read operation from 60 to 120 ns
- `dout<7:0>`: even bits high and odd bits low

![The din input pattern used for the write and read test.](/images/sram/write-read-input.png)

![Address 000 selecting the first row.](/images/sram/write-read-address.png)

![The phi1, phi2, and mem_read control sequence.](/images/sram/write-read-control.png)

![The dout output pattern with even bits high and odd bits low.](/images/sram/write-read-output.png)

The output reproduced the selected data pattern correctly.

<br>

## Repeated Read Verification

To verify that reading did not disturb stored data, I performed one write followed by two consecutive reads. The address and input pattern remained the same:

- Write: 0 to 60 ns
- First read: 60 to 120 ns
- Second read: 120 to 180 ns

![Control signals for one write and two repeated reads.](/images/sram/repeated-read-control.png)

![The stable dout pattern reproduced by both reads.](/images/sram/repeated-read-output.png)

The output remained even-high and odd-low for both reads, confirming that the read operations did not corrupt the stored value. In this test, one output bit took approximately **10 ns** to fully charge, because of the capacitance on the output bus.

<br>

## Timing and Measurement

The testbench-level read delay was about **60 ns**. This measurement includes the width and timing of the generated control pulses, particularly `phi1`, so it represents the complete testbench observation rather than a transistor-stage delay.

![The testbench read-delay measurement.](/images/sram/read-delay-overall.png)

![The individual-component read-delay measurement.](/images/sram/read-delay-component.png)

It is also useful to separate the timing of the individual circuit sections:

| Stage                              | Measured delay |
| ---------------------------------- | -------------: |
| Bit-line precharge                 |          70 ps |
| Differential sense amplifier       |          50 ps |
| `mem_read` to `dout` buffer        |          10 ns |
| Wordline selection to memory write |          58 ps |

![Precharge phase delay measurement.](/images/sram/precharge-delay.png)

![Differential sense-amplifier delay measurement.](/images/sram/sense-delay.png)

![mem_read-to-dout buffer delay measurement.](/images/sram/buffer-delay.png)

The 10 ns buffer delay includes output-bus charging and was not the intrinsic sense-amplifier delay. The report's combined component estimate is approximately **120 ps** for precharge and wordline activation, differential amplification, and output buffering. Because "read delay" can start at different points in the control sequence, this component-level value should be distinguished from the roughly 60 ns testbench result.

![The component-level read-delay summary.](/images/sram/component-read-delay.png)

![Write-enable-to-memory write-delay measurement.](/images/sram/write-delay.png)

<br>

## Layout

The physical layout follows the same 8-by-8 organization as the schematic. The row decoder connects to the eight wordlines, and the column circuitry is arranged around the complementary bit-line pairs.

![The decoder integrated with the 8x8 SRAM array wordlines.](/images/sram/decoder-layout.png)

The individual transistor-level components were synthesized and passed DRC and LVS verification in Cadence, providing checked building blocks for the memory system.

<br>

## Conclusion

This 8x8 SRAM combines row decoding, differential sensing, precharge, tristate read/write control, and column-level drivers into a complete memory system. The design also highlights an important distinction in VLSI work: testbench timing can include clock periods and bus capacitance, while component-level timing exposes the delay of the decoder, precharge network, sense amplifier, and write path themselves.

The most important measured values are the **70 ps precharge**, **50 ps sense-amplifier delay**, **58 ps write delay**, and the approximately **120 ps component-level read estimate**.

📄 [Read the full project report (PDF)](/papers/PS8_VLSI%20%281%29.pdf)
