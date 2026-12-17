cmake_minimum_required(VERSION 3.21)
project(StromGdiSurface LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 17)
find_package(Qt6 6.8 REQUIRED COMPONENTS Gui Widgets)
if(NOT TARGET Qt6::GuiPrivate)
  message(FATAL_ERROR "Qt Gui private headers required for actual GDI engine proof")
endif()
add_executable(stromscript-gdi main.cpp)
target_link_libraries(stromscript-gdi PRIVATE Qt6::Gui Qt6::GuiPrivate Qt6::Widgets)
qt_add_resources(stromscript-gdi fonts PREFIX "/" BASE "${CMAKE_CURRENT_SOURCE_DIR}/../.." FILES
  ../../fonts/CourierPrime-Regular.ttf ../../fonts/CourierPrime-Bold.ttf
  ../../fonts/CourierPrime-Italic.ttf ../../fonts/CourierPrime-BoldItalic.ttf)

if(WIN32)
  target_link_libraries(stromscript-gdi PRIVATE gdi32)
endif()
