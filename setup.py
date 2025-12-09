from setuptools import setup, find_packages

with open("requirements.txt") as f:
	install_requires = f.read().strip().split("\n")

# get version from __version__ variable in sidebar_items/__init__.py
from sidebar_items import __version__ as version

setup(
	name="sidebar_items",
	version=version,
	description="Control which sidebar menu items are visible to each user",
	author="Your Company",
	author_email="your-email@example.com",
	packages=find_packages(),
	zip_safe=False,
	include_package_data=True,
	install_requires=install_requires
)
