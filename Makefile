.PHONY: clean all

all:
	bun run tsc

clean:
	rm -rf ./dist