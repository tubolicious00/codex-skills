"""Run inside a new untouched starter. Silent, geometry-only test. Never writes a deliverable."""
from pathlib import Path
import subprocess as sp,sys
from reel import read,setup,player,drawn,need,call,verify_moves
def generate():
    job=read('reel.json');setup(job)
    layout=job['scenes'][3]['layout']
    need(layout in ('offset','diagram'),'Use either unedited starter.')
    dest='out/'+layout+'-proof.mp4'
    args='ffmpeg -nostdin -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -an -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 4 -preset veryfast -crf 16 -movflags +faststart'.split()
    with player(True) as frame,sp.Popen(args+[dest],stdin=sp.PIPE) as proc:
        try:
            for k in range(205,369):
                proc.stdin.write(frame(k/30))
            drawn(frame)
            for k in (222,242,292,354):
                x=frame(k/30);frame(7.2);need(frame(k/30)==x,'Seek failure')
        finally:proc.stdin.close()
        need(proc.wait()==0,'Proof encode failed')
    call('ffmpeg','-nostdin','-v','error','-xerror','-i',dest,'-f','null','-')
    print(dest, 'F205–368, 164 frames, 30 fps, native paper and diagram, no external media or audio.')
if __name__=='__main__':generate()
