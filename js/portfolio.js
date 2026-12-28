$(function () {
	var $filters = $('input[name="portfolio-filter"]');
	var params = new URLSearchParams(window.location.search);
	var isSiteCatalog = !!document.querySelector(".portfolio-site-catalog");
	var selectedSiteType = isSiteCatalog
		? document.querySelector(
			'.portfolio-site-catalog input[name="portfolio-filter"][checked]',
		)?.dataset.type
		: null;
	var currentType =
		(isSiteCatalog && params.get("type")) || params.get("data") || selectedSiteType;
	var filterPath = isSiteCatalog
		? document.querySelector(
			'.portfolio-site-catalog input[name="portfolio-filter"][data-type="all"]',
		)?.dataset.url || window.location.pathname
		: window.location.pathname;

	function setFilterParams(searchParams, selectedType) {
		if (isSiteCatalog) {
			searchParams.delete("data");
			if (selectedType === "all") {
				searchParams.delete("type");
			} else {
				searchParams.set("type", selectedType);
			}
		} else {
			searchParams.set("data", "#" + selectedType);
		}
	}

	// Определяем страницу и тип по умолчанию
	var defaultType;
	var pathname = window.location.pathname;

	if (pathname.includes("/portfolio/logo")) {
		defaultType = "rekl";
	} else {
		defaultType = "all";
	}

	// Если тип не задан, используем значение по умолчанию.
	if (!currentType) {
		currentType = "#" + defaultType;
		setFilterParams(params, defaultType);
		var newUrl = window.location.pathname + "?" + params.toString();
		window.history.replaceState({}, "", newUrl);
	}

	// Обрабатываем текущий тип
	var type = currentType.replace("#", "");
	var $target = $filters.filter('[data-type="' + type + '"]');

	if ($target.length) {
		$target.prop("checked", true);
	}

	window.syncTabsToSelect?.();

	// При первом открытии загружаем выбранную категорию через PJAX.
	if ((params.has("data") || isSiteCatalog) && !params.has("page")) {
		setFilterParams(params, type);
		params.set("page", 1);
		var url = filterPath + "?" + params.toString();

		// Удаляем класс show перед начальной загрузкой
		const container = document.querySelector(".portfolio");
		const wrapper = container?.querySelector(".portfolio-block");
		if (wrapper && wrapper.classList.contains("show")) {
			wrapper.classList.remove("show");
		}

		$.pjax.reload({
			container: "#porfolio-body-content",
			url: url,
			push: false,
			replace: true,
			timeout: 5000,
		});
	}

	// Обработчик изменений переключателей
	$filters.on("change", function () {
		var $this = $(this);
		params = new URLSearchParams(window.location.search);

		// Удаляем класс show перед отправкой PJAX-запроса
		const container = document.querySelector(".portfolio");
		const wrapper = container?.querySelector(".portfolio-block");
		if (wrapper && wrapper.classList.contains("show")) {
			wrapper.classList.remove("show");
		}

		if ($this.is(":checked")) {
			$filters.not($this).prop("checked", false);
			setFilterParams(params, $this.data("type"));
		} else {
			params.delete("data");
			if (isSiteCatalog) params.delete("type");
		}

		params.set("page", 1);
		var url = filterPath + "?" + params.toString();

		$.pjax.reload({
			container: "#porfolio-body-content",
			url: url,
			push: true,
			replace: false,
			timeout: 5000,
		});
	});

	var portfolioReloadSucceeded = false;
	$(document).on("pjax:success", "#porfolio-body-content", function () {
		portfolioReloadSucceeded = true;
		var headingData = this.querySelector("#portfolio-h1-holder");
		var heading = document.querySelector(".portfolio-site-catalog h1 .title_h1 > .d-md-none");
		if (heading && headingData?.dataset.h1) {
			heading.textContent = headingData.dataset.h1;
		}
		var shortHeading = document.querySelector(".portfolio-site-catalog h1 .portfolio-heading-short");
		if (shortHeading && headingData?.dataset.shortH1) {
			shortHeading.textContent = headingData.dataset.shortH1;
		}
	});

	$(document).on("pjax:end", "#porfolio-body-content", function () {
		if (portfolioReloadSucceeded) {
			window.updatePortfolioCounter?.();
			portfolioReloadSucceeded = false;
		}
		window.scrollTo({ top: 0, behavior: "smooth" });
		console.log("pjax end");

		// Запускаем анимацию после загрузки контента
		setTimeout(function () {
			const container = document.querySelector(".portfolio");
			const wrapper = container?.querySelector(".portfolio-block");
			if (wrapper && !wrapper.classList.contains("show")) {
				wrapper.classList.add("show");
			}
		}, 50);

		gallerySelector();
		initPopups();
		sitePreview();
		sliderInitialize();
	});

	// Если не было PJAX-загрузки, все равно показываем контент с анимацией
	setTimeout(function () {
		if ((!params.has("data") && !params.has("type")) || params.has("page")) {
			const container = document.querySelector(".portfolio");
			const wrapper = container?.querySelector(".portfolio-block");
			if (wrapper && !wrapper.classList.contains("show")) {
				wrapper.classList.add("show");
			}
		}
	}, 100);
});
