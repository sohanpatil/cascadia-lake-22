#pragma once
// Context actions require a new press after a focus change or reconnection.
struct PressLatch25 {
 unsigned last=0;
 bool seeded=false;
 void clear(){seeded=false;}
 unsigned poll(unsigned buttons){
  unsigned edges=seeded?(buttons&~last):0;
  last=buttons;seeded=true;
  return edges;
 }
};
