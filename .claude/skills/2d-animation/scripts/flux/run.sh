#!/bin/bash
# run.sh <venv> <model dir> <out dir> <jobs.json> -- FLUX.1-schnell (Apache-2.0) comic panels on a 4-core / 15 GB CPU box, ~4 min per 640x1088 picture.
# venv: pip install openvino-genai huggingface_hub pillow numpy. model: HF_HUB_DISABLE_XET=1 snapshot_download("OpenVINO/FLUX.1-schnell-int4-ov") (9 GB).
# jobs.json: [{"name","seed","w","h","prompt"}]. The network is loaded in three parts (draw.py): all at once is killed for lack of memory.
H=$(cd "$(dirname "$0")" && pwd); P="$1/bin/python -I"
$P "$H/stage.py" enc "$2" "$3" "$4" && $P "$H/draw.py" "$2" "$3" "$4" && $P "$H/stage.py" dec "$2" "$3" "$4" && echo ALLDONE || { echo FAILED; exit 1; }
