# Sample video

The first minute of [Tears of Steel](https://mango.blender.org), (CC) Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). It was shortened and saved in three smaller qualities.

`tears-of-steel/master.m3u8` lists the qualities. Each folder holds one quality, cut into 15 pieces of 4 seconds. The player picks the quality that fits the connection. `en.vtt` has the captions. `descriptions.en.vtt` says what the picture shows, for the audio description. Its texts were written for this project, and only have times at which nobody speaks.

The [Storybook workflow](../../../.github/workflows/storybook.yml) puts this folder online with every merge into `main`: https://pisethtang.github.io/tenfoot-stream/video/tears-of-steel/master.m3u8

## How the files were made

`start.mov` is the first minute of [tears_of_steel_720p.mov](https://download.blender.org/demo/movies/ToS/). The pieces of all qualities start at the same moments, so the player can change the quality between two pieces.

```sh
ffmpeg -i start.mov -t 60 \
  -filter_complex "[0:v]split=3[a][b][c];[a]scale=426:178[v0];[b]scale=640:266[v1];[c]null[v2]" \
  -map "[v0]" -map 0:a -map "[v1]" -map 0:a -map "[v2]" -map 0:a \
  -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -g 96 -keyint_min 96 -sc_threshold 0 \
  -crf:v:0 27 -maxrate:v:0 300k -bufsize:v:0 600k \
  -crf:v:1 26 -maxrate:v:1 700k -bufsize:v:1 1400k \
  -crf:v:2 25 -maxrate:v:2 1800k -bufsize:v:2 3600k \
  -c:a aac -ac 2 -b:a 96k \
  -f hls -hls_time 4 -hls_playlist_type vod -hls_segment_type fmp4 -hls_flags independent_segments \
  -master_pl_name master.m3u8 -var_stream_map "v:0,a:0,name:178p v:1,a:1,name:266p v:2,a:2,name:534p" \
  -hls_fmp4_init_filename init.mp4 -hls_segment_filename "tears-of-steel/%v/%02d.m4s" "tears-of-steel/%v/index.m3u8"
```
