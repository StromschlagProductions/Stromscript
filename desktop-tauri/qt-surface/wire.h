#pragma once
#include <cstddef>
#include <cstdint>
#include <vector>
// Lossless transport only: white/transparent gaps + unchanged opaque RGB.
// This is neither a glyph-alpha estimate nor an image codec/raster operation.
// Empty result selects the original RGBA packet when runs would be larger.
static std::vector<unsigned char> whiteRuns(const unsigned char *rgba,std::size_t bytes){
  std::vector<unsigned char> out;out.reserve(bytes/4);
  const auto count=bytes/4;std::size_t pos=0;
  auto number=[&](std::size_t n){for(int shift=0;shift<32;shift+=8)out.push_back(static_cast<unsigned char>(n>>shift));};
  while(pos<count){
    const auto begin=pos;
    while(pos<count&&rgba[pos*4+3]==0&&rgba[pos*4]==255&&rgba[pos*4+1]==255&&rgba[pos*4+2]==255)++pos;
    const auto start=pos;
    while(pos<count&&rgba[pos*4+3]==255)++pos;
    if(pos==start&&pos<count)return {};
    const auto length=pos-start;
    if(out.size()+8+length*3>=bytes)return {};
    number(start-begin);number(length);
    for(auto i=start;i<pos;++i)out.insert(out.end(),rgba+i*4,rgba+i*4+3);
  }
  return out;
}
