# Graph Report - vassily60.github.io  (2026-12-19)

## Corpus Check
- Large corpus: 683 files · ~252,541 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 601 nodes · 850 edges · 23 communities (22 shown, 1 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 90 edges (avg confidence: 0.87)
- Token cost: 598,809 input · 0 output

## Community Hubs (Navigation)
- Hugo Site Setup & Theme
- Drone SIFT/ORB Localization
- Adder & Shifter Layouts (PS6/PS7)
- Sign Language Recognition
- Microcontroller Core Report
- Resume (Sept)
- About Page & Coursework
- Resume (Nov)
- GitHub Actions Workflow
- Resume (Updated)
- Instruction Decoder & Datapath
- LIG Wearable Sensor Paper
- OTA Analog Design Concepts
- Jumping Robot Dynamics
- TE Mode Multiplexer Photonics
- Adder & Shifter Project Pages
- Drone & ASL Project Pages
- Two-Stage OTA & Bandgap Pages
- 8x8 SRAM Design
- FPGA Piano Lab Report
- Pixel Readout Chip
- FPGA Piano Project Page
- Projects Section Index

## God Nodes (most connected - your core abstractions)
1. `CLAUDE.md project guide` - 20 edges
2. `Flying Blind: SIFT vs ORB for GPS-Free Drone Localization` - 19 edges
3. `Single-Legged Jumping Robot Paper` - 18 edges
4. `Rapid Prototyping of LIG Sensors with Open-Source Silicon` - 18 edges
5. `Reports and Design Projects page` - 16 edges
6. `8-bit Accumulator-Based Microcontroller Core` - 14 edges
7. `Sign Language-Controlled Robot: A Simple and Time-Efficient Approach to Human-Machine Interaction` - 14 edges
8. `8-bit Accumulator-Based Microcontroller Core (65 nm)` - 13 edges
9. `8-bit Accumulator Microcontroller Core` - 13 edges
10. `Design Project: 8x8 SRAM Memory` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Blog Rebuild Spec (outdated Copilot spec)` --references--> `About Me page`  [INFERRED]
  BLOG_SPEC.md → content/about.md
- `Site back link script` --implements--> `Theme customisation by overrides`  [INFERRED]
  layouts/partials/extend_footer.html → CLAUDE.md
- `Google Tag Manager (GTM-N5PRQJQF)` --implements--> `Theme customisation by overrides`  [INFERRED]
  layouts/partials/extend_head.html → CLAUDE.md
- `menu.main navigation` --references--> `About Me page`  [INFERRED]
  hugo.toml → content/about.md
- `menu.main navigation` --references--> `Experiences timeline page`  [INFERRED]
  hugo.toml → content/experience.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **PaperMod theme override layer** — layouts__default_list_list_template, layouts_partials_home_info_home_hero, layouts_partials_extend_head_mathjax_config, layouts_partials_extend_footer_back_link, layouts_partials_templates_schema_json_schema_json, claude_theme_override_pattern [EXTRACTED 1.00]
- **Analog modulation schemes (AM/FM/PM)** — content_posts_first_post_amplitude_modulation, content_posts_first_post_frequency_modulation, content_posts_first_post_phase_modulation, content_posts_first_post_carrier_wave [EXTRACTED 1.00]
- **EE E4321 VLSI design project series** — content_papers_microcontroller_core, content_papers_pla_instruction_decoder, content_papers_8x8_sram, content_papers_barrel_shifter, content_papers_ripple_carry_adder [EXTRACTED 1.00]
- **VLSI blocks integrated into the 8-bit microcontroller core** — content_projects_8bitadder_ripple_carry_adder, content_projects_8bitbarrelshifter_barrel_shifter, content_projects_8x8sram_sram_8x8, content_projects_instruction_decoder_pla_decoder, content_projects_microcontroller_core_microcontroller_core [EXTRACTED 1.00]
- **OTA stability vs speed trade-off** — content_projects_two_stage_ota_miller_compensation, content_projects_two_stage_ota_phase_margin, content_projects_two_stage_ota_noninverting_feedback, content_projects_two_stage_ota_oscilloscope_load [EXTRACTED 1.00]
- **OTA stability design: Miller compensation sets UGF and phase margin** — static_papers_analog_project_final_report_miller_compensation, static_papers_analog_project_final_report_compensation_capacitor_cc, static_papers_analog_project_final_report_compensation_resistor_rc, static_papers_analog_project_final_report_unity_gain_frequency, static_papers_analog_project_final_report_phase_margin [EXTRACTED 1.00]
- **Two-stage OTA signal path** — static_papers_analog_project_final_report_nmos_differential_input_pair, static_papers_analog_project_final_report_pmos_active_load, static_papers_analog_project_final_report_second_gain_stage, static_papers_analog_project_final_report_bias_circuit [EXTRACTED 1.00]
- **FPGA piano note pipeline: input encoding to tone and display** — static_papers_digitalelectronics_one_hot_note_encoding, static_papers_digitalelectronics_push_button_note_modifiers, static_papers_digitalelectronics_note_decoder, static_papers_digitalelectronics_clock_divider, static_papers_digitalelectronics_seven_segment_display_driver [INFERRED 0.85]
- **SRAM read/write access path** — static_papers_microcontrollercorefullreport_address_decoder, static_papers_microcontrollercorefullreport_precharge_circuit, static_papers_microcontrollercorefullreport_write_driver, static_papers_microcontrollercorefullreport_sense_amplifier, static_papers_microcontrollercorefullreport_two_phase_clock [EXTRACTED 1.00]
- **Accumulator datapath (mem -> add/shift -> 3:1 mux -> acc)** — static_papers_microcontrollercorefullreport_sram_8x8, static_papers_microcontrollercorefullreport_adder_subtractor, static_papers_microcontrollercorefullreport_barrel_shifter, static_papers_microcontrollercorefullreport_mux_3to1, static_papers_microcontrollercorefullreport_accumulator_latch, static_papers_microcontrollercorefullreport_pla_decoder [EXTRACTED 1.00]
- **Factors limiting max clock frequency** — static_papers_microcontrollercorefullreport_critical_path_sub, static_papers_microcontrollercorefullreport_clock_buffer_degradation, static_papers_microcontrollercorefullreport_sram_8x8, static_papers_microcontrollercorefullreport_max_frequency [EXTRACTED 1.00]
- **SRAM Read Path** — static_papers_ps8_vlsi__1__bitline_precharge, static_papers_ps8_vlsi__1__differential_sense_amplifier, static_papers_ps8_vlsi__1__tristate_buffer, static_papers_ps8_vlsi__1__read_driver [EXTRACTED 1.00]
- **Adder/Subtractor with Overflow** — static_papers_ps6_vlsi__full_adder, static_papers_ps6_vlsi__xor_gate, static_papers_ps6_vlsi__subtract_control, static_papers_ps6_vlsi__overflow_detection [EXTRACTED 1.00]
- **Accumulator datapath: SRAM/bus -> adder/shifter -> mux -> accumulator** — static_papers_ps9_vlsi_instruction_decoder__1__sram_8x8, static_papers_ps9_vlsi_instruction_decoder__1__ripple_carry_adder, static_papers_ps9_vlsi_instruction_decoder__1__barrel_shifter, static_papers_ps9_vlsi_instruction_decoder__1__multiplexer_3_to_1, static_papers_ps9_vlsi_instruction_decoder__1__accumulator, static_papers_ps9_vlsi_instruction_decoder__1__processor_memory_bus [EXTRACTED 1.00]
- **PLA decoder built from Espresso-minimized pseudo-NMOS AND/OR planes** — static_papers_ps9_vlsi_instruction_decoder__1__instruction_decoder_pla, static_papers_ps9_vlsi_instruction_decoder__1__and_plane, static_papers_ps9_vlsi_instruction_decoder__1__or_plane, static_papers_ps9_vlsi_instruction_decoder__1__espresso, static_papers_ps9_vlsi_instruction_decoder__1__pseudo_nmos_logic [EXTRACTED 1.00]
- **Factors limiting clock speed: SUB critical path, SRAM read, clock slew** — static_papers_ps9_vlsi_instruction_decoder__1__max_clock_frequency, static_papers_ps9_vlsi_instruction_decoder__1__critical_path, static_papers_ps9_vlsi_instruction_decoder__1__sram_8x8, static_papers_ps9_vlsi_instruction_decoder__1__two_phase_clock, static_papers_ps9_vlsi_instruction_decoder__1__clock_buffering [EXTRACTED 1.00]
- **Mode multiplexer design: V-number, phase matching, coupling length** — static_papers_design_of_a_two_channel_te_mode_multiplexerusing_phase_matched_slab_waveguide_couplers__1__v_number_mode_condition, static_papers_design_of_a_two_channel_te_mode_multiplexerusing_phase_matched_slab_waveguide_couplers__1__phase_matching, static_papers_design_of_a_two_channel_te_mode_multiplexerusing_phase_matched_slab_waveguide_couplers__1__supermode_coupling_length, static_papers_design_of_a_two_channel_te_mode_multiplexerusing_phase_matched_slab_waveguide_couplers__1__silicon_bus_waveguide, static_papers_design_of_a_two_channel_te_mode_multiplexerusing_phase_matched_slab_waveguide_couplers__1__thin_input_guide_w2 [EXTRACTED 1.00]
- **Jump trajectory optimization pipeline** — static_papers_jumpingrobot_3_dof_planar_serial_leg_model, static_papers_jumpingrobot_inverse_kinematics, static_papers_jumpingrobot_jacobian_matrix, static_papers_jumpingrobot_trajectory_optimization, static_papers_jumpingrobot_inverse_dynamics, static_papers_jumpingrobot_ground_reaction_force, static_papers_jumpingrobot_peak_joint_torque_requirement [EXTRACTED 1.00]
- **LIG sensor readout signal chain** — static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_penta_direction_strain_sensor, static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_wheatstone_bridge, static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_transimpedance_amplifier, static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_sallen_key_antialiasing_filter, static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_14_bit_asynchronous_sar_adc, static_papers_rapid_prototyping_of_laser_induced_graphene_sensors_with_open_source_silicon_paving_the_way_for_low_cost_and_robust_flexible_wearable_sensing_software_fir_filter [EXTRACTED 1.00]
- **Analog/RF IC design projects in Cadence** — static_papers_vassilylombard_resume_0914_2_4_ghz_cmos_lna, static_papers_vassilylombard_resume_0914_bicmos_bandgap_voltage_reference, static_papers_vassilylombard_resume_0914_cadence_virtuoso, static_papers_vassilylombard_resume_0914_drc_lvs_and_parasitic_extraction [INFERRED 0.75]
- **Computer vision projects on resume** — static_papers_resumevassilyupdated_fish_identification_computer_vision_model, static_papers_resumevassilyupdated_hybrid_fusion_hand_sign_recognition_model, static_papers_resumevassilyupdated_tensorflow, static_papers_resumevassilyupdated_sign_language_controlled_robot [INFERRED 0.75]
- **Drone-to-satellite localization flow** — static_papers_drone_satellite_project_feature_based_localization_pipeline, static_papers_drone_satellite_project_overlapping_satellite_tiling_1024px_stride_512, static_papers_drone_satellite_project_brute_force_descriptor_matching, static_papers_drone_satellite_project_lowe_s_ratio_test, static_papers_drone_satellite_project_ransac_homography_estimation, static_papers_drone_satellite_project_gps_position_estimate [EXTRACTED 1.00]
- **Robot camera -> laptop fusion model -> robot motion pipeline** — static_papers_sign_language_project_raspberry_pi_robot, static_papers_sign_language_project_tcp_ip_client_server, static_papers_sign_language_project_least_blurry_frame_buffer, static_papers_sign_language_project_hybrid_fusion_model [EXTRACTED 1.00]
- **VGG16 + DenseNet201 attention fusion** — static_papers_sign_language_project_vgg16, static_papers_sign_language_project_densenet201, static_papers_sign_language_project_attention_mechanism, static_papers_sign_language_project_hybrid_fusion_model [EXTRACTED 1.00]
- **Training datasets for direction signs** — static_papers_sign_language_project_kaggle_asl_alphabet_dataset, static_papers_sign_language_project_self_made_dataset, static_papers_sign_language_project_mixed_dataset, static_papers_sign_language_project_direction_signs_lrns [EXTRACTED 1.00]

## Communities (23 total, 1 thin omitted)

### Community 0 - "Hugo Site Setup & Theme"
Cohesion: 0.06
Nodes (51): Default content archetype (draft), Blog Rebuild Spec (outdated Copilot spec), paginate = 8 (removed Hugo setting), Site title 'Vassily Lombard — Science & Curiosity', assets/css/extended/custom-home.css, PaperMod Fuse.js search, GitHub Actions deploy to GitHub Pages, Hugo 0.146.0 extended CI pin (+43 more)

### Community 1 - "Drone SIFT/ORB Localization"
Cohesion: 0.06
Nodes (42): Brute Force Descriptor Matching, Difference of Gaussians Scale Space, Ding et al. 2020 Cross-View UAV-Satellite Matching, Drone Resolution Reduction, Elorabi et al. 2023 Optimizing SIFT for UAV-Satellite, Failure Thresholds, FAST Corner Detector, Feature-Based Localization Pipeline (+34 more)

### Community 2 - "Adder & Shifter Layouts (PS6/PS7)"
Cohesion: 0.06
Nodes (42): 370 ps Carry-Propagation Critical Path, Transistor-Level Full Adder, 8-bit Ripple-Carry Adder (project page), PS6 VLSI Report (PDF), 8-bit Ripple-Carry Adder, XOR Gate (subtraction via two's complement), 8-bit Logical Left Barrel Shifter, 46.2 ps Critical Path (s<2> to Y<7>) (+34 more)

### Community 3 - "Sign Language Recognition"
Cohesion: 0.08
Nodes (34): 3D CNN, Accessibility and Inclusion, American Sign Language (ASL), Barbhuiya et al. 2021 - CNN-Based Feature Extraction and Classification for Sign Language, Cross-Dataset Evaluation (Table 2), Dadashzadeh et al. 2020 - HGR-Net Fusion Network, Figure 6: Data Flow Architecture, DenseNet201 (+26 more)

### Community 4 - "Microcontroller Core Report"
Cohesion: 0.08
Nodes (31): 8-bit Level-Sensitive Accumulator Latch, 8-bit Ripple-Carry Adder/Subtractor, 3-to-8 Address Decoder (wordline select), Three-Stage Logical Left Barrel Shifter, 8-bit Tri-State Bus Driver, Cadence, Decoder Control Signal Table (Fig. 25-26), Espresso Logic Minimizer (+23 more)

### Community 5 - "Resume (Sept)"
Cohesion: 0.07
Nodes (35): AWS Elastic Beanstalk, BA in Data Science, BS in Computer Engineering, Bubble Tracking Algorithm, Cleanroom Silicon Characterization, Columbia UEIL Lab, Columbia University, Dark Current and Quantum Efficiency (+27 more)

### Community 6 - "About Page & Coursework"
Cohesion: 0.08
Nodes (34): About Me page, Analog Electronic (ELEN4312), Awards and Recognitions, Columbia University (Computer Engineering), Intro to Communication Systems (ELEN3701), Courses (Fall 2025 - Fall 2026), Digital VLSI Circuits (ELEN4321), Earlham College (+26 more)

### Community 7 - "Resume (Nov)"
Cohesion: 0.08
Nodes (32): 2.4-GHz CMOS LNA, 8-bit Ripple Carry Adder, Autonomous Arduino Mobile Robot, BA in Data Science, BiCMOS Bandgap Voltage Reference, BS in Computer Engineering, Bubble Tracking Algorithm, Cadence Virtuoso (+24 more)

### Community 8 - "GitHub Actions Workflow"
Cohesion: 0.07
Nodes (31): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+23 more)

### Community 9 - "Resume (Updated)"
Cohesion: 0.08
Nodes (31): 2.4-GHz CMOS LNA, Autonomous Arduino Mobile Robot, BA in Data Science, BiCMOS Bandgap Voltage Reference, BS in Computer Engineering, Bubble Tracking Algorithm, Cadence Virtuoso, Cleanroom Silicon Characterization (+23 more)

### Community 10 - "Instruction Decoder & Datapath"
Cohesion: 0.12
Nodes (24): Accumulator (acc), PLA AND Plane, Three-Stage Logical Barrel Shifter, 8-bit Bus Driver (Tristate Buffer), Decoder Control Signals (byp, drv, rd, wr, ldb, stb, mux<2:0>, sub), Critical Path (SUB, 683 ps), HW 7 Report (Barrel Shifter), Instruction Decoder (Pseudo-NMOS PLA) (+16 more)

### Community 11 - "LIG Wearable Sensor Paper"
Cohesion: 0.11
Nodes (31): 14-bit Asynchronous SAR ADC, AFE Readout ASIC, Capacitive DAC, Class AB Folded-Cascode OPAMP, CO2 IR Laser Fabrication, Composite Multifunctional Sensor, Figure 10 Temperature Characterization, Figure 4 Die Shot (+23 more)

### Community 12 - "OTA Analog Design Concepts"
Cohesion: 0.12
Nodes (19): Bias Circuit and Current Mirrors (M7/M8), Cadence Spectre, CMOS Oscilloscope Driver Amplifier, Compensation Capacitor Cc, Compensation Resistor Rc, DC Loop Gain and DC Accuracy, NMOS Differential Input Pair (M1/M2), Non-Inverting Feedback Configuration (+11 more)

### Community 13 - "Jumping Robot Dynamics"
Cohesion: 0.16
Nodes (19): 3-DOF Planar Serial Leg Model, Bio-Inspired Jumping Robots Review, Collocation Constraints, Denavit-Hartenberg Table, Figure 2 Optimal Joint Trajectories, Figure 3 Optimal Joint Torque Profiles, Ground Reaction Force, Inverse Dynamics (+11 more)

### Community 14 - "TE Mode Multiplexer Photonics"
Cohesion: 0.18
Nodes (14): 2D Slab Waveguide Model, Effective Index, Figure 1 Effective Index and Power Transfer, Figure 2 Wavelength and Thickness Sensitivity, Finite-Difference Mode Solver, Silicon Bus Waveguide, TE0 Mode, TE1 Mode (+6 more)

### Community 15 - "Adder & Shifter Project Pages"
Cohesion: 0.21
Nodes (13): Adder Layout (8 Full Adders, 9 XOR Gates), Critical Path Delay 370ps, Design Project Part I: 8-bit Ripple-Carry Adder, Full Adder, Signed Two's Complement Range [-128,127], Static Ripple-Carry Adder, XOR Gate, 2-to-1 Multiplexer (+5 more)

### Community 16 - "Drone & ASL Project Pages"
Cohesion: 0.16
Nodes (15): Image Degradation Experiments (blur, noise, resolution), Homography Estimation, OpenCV / rasterio, ORB Feature Detector, GPS-Free Drone Navigation (project page), Drone-Satellite Project Paper (PDF), SIFT Feature Detector, UAV-VisLoc Dataset (+7 more)

### Community 17 - "Two-Stage OTA & Bandgap Pages"
Cohesion: 0.14
Nodes (11): 1.2 V Bandgap Voltage Reference, CMOS Bandgap Voltage Reference (draft page), Parasitic Extraction (pre vs post layout), PVT Corners and Monte Carlo Analysis, Analog Project Final Report (PDF), Oscilloscope Load (1 MOhm || 20 pF), Two-Stage OTA Oscilloscope Driver (project page), 82.9 deg Phase Margin (+3 more)

### Community 18 - "8x8 SRAM Design"
Cohesion: 0.31
Nodes (13): 3-to-8 Decoder, 8x8 SRAM Array, Bitline Precharge, Design Project: 8x8 SRAM Memory, Differential Sense Amplifier, Read Delay ~120ps, Read Driver, Top-Level SRAM Layout (+5 more)

### Community 19 - "FPGA Piano Lab Report"
Cohesion: 0.26
Nodes (11): Clock Divider, Digital Electronics Lab 5: FPGA Piano, MMCM Clock Manager, Multiplexed Display Scanning, Note Decoder (note_gen.vhd), One-Hot Switch Note Encoding, ONE_SHOT Synchronisation Pulse, Push-Button Sharp/Flat/Octave Modifiers (+3 more)

### Community 20 - "Pixel Readout Chip"
Cohesion: 0.29
Nodes (7): 4T Pixel, Global Shutter Pixel (voltage-domain storage), Pixel Readout Chip (project page), Hybrid Rolling/Global Shutter Pixel Readout Chip, Rolling Shutter, Silicon Characterization in Cleanroom, STMicroelectronics Internship

### Community 21 - "FPGA Piano Project Page"
Cohesion: 0.33
Nodes (5): Counter/Toggle Clock Divider, Digital Electronics Report (PDF), VHDL FPGA Digital Piano, FPGA Digital Piano (project page), Scanned Seven-Segment Display

## Knowledge Gaps
- **146 isolated node(s):** `Site title 'Vassily Lombard — Science & Curiosity'`, `Hugo (extended)`, `public/ and docs/ leftover build output`, `assets/css/extended/custom-home.css`, `projects-list-grid section layout` (+141 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 180 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md project guide` connect `Hugo Site Setup & Theme` to `About Page & Coursework`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Reports and Design Projects page` (e.g. with `goldmark renderer unsafe = true` and `menu.main navigation`) actually correct?**
  _`Reports and Design Projects page` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Site title 'Vassily Lombard — Science & Curiosity'`, `Hugo (extended)`, `public/ and docs/ leftover build output` to the rest of the system?**
  _146 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Hugo Site Setup & Theme` be split into smaller, more focused modules?**
  _Cohesion score 0.05844155844155844 - nodes in this community are weakly interconnected._
- **Why does `Reports and Design Projects page` connect `About Page & Coursework` to `Hugo Site Setup & Theme`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Should `Drone SIFT/ORB Localization` be split into smaller, more focused modules?**
  _Cohesion score 0.057624113475177305 - nodes in this community are weakly interconnected._
- **Why does `menu.main navigation` connect `Hugo Site Setup & Theme` to `About Page & Coursework`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._