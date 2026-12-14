// Isolated conformance probe, not an editor or a production Qt integration.
#include "hunspell.hxx"
#include <fstream>
#include <iostream>
#include <string>
int main(int argc, char **argv) {
  if (argc != 3 || !std::ifstream(argv[1]).good() || !std::ifstream(argv[2]).good()) {
    std::cerr << "Expected local affix and dictionary paths.\n";
    return 1;
  }
  Hunspell engine(argv[1], argv[2]);
  std::string word;
  while (std::getline(std::cin, word)) {
    if (!word.empty() && word.back() == '\r') word.pop_back();
    if (word.empty() || word.size() > 512 || word.find('\0') != std::string::npos) return 2;
    std::cout << (engine.spell(word) ? "1\n" : "0\n");
  }
  return 0;
}
